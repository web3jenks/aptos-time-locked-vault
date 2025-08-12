module vault_addr::time_locked_vault {
    use std::signer;
    use aptos_framework::coin;
    use aptos_framework::aptos_coin::AptosCoin;
    use aptos_framework::timestamp;
    use aptos_framework::event;

    const E_NOT_UNLOCKED: u64 = 1;
    const E_INSUFFICIENT_BALANCE: u64 = 2;
    const E_INVALID_LOCK_DURATION: u64 = 3;
    const E_VAULT_ALREADY_EXISTS: u64 = 4;
    const E_VAULT_NOT_FOUND: u64 = 5;

    struct Vault<phantom AssetType> has key {
        locked_coins: coin::Coin<AssetType>,
        unlock_time: u64,
        initial_amount: u64,
        lock_duration: u64,
    }

    #[event]
    struct DepositEvent has drop, store {
        owner: address,
        amount: u64,
        unlock_time: u64,
        lock_duration: u64,
    }

    #[event]
    struct WithdrawEvent has drop, store {
        owner: address,
        amount: u64,
        withdrawn_at: u64,
    }

    public entry fun create_vault<AssetType>(
        account: &signer,
        amount: u64,
        lock_duration_seconds: u64
    ) {
        let sender = signer::address_of(account);
        let current_time = timestamp::now_seconds();
        
        assert!(lock_duration_seconds > 0, E_INVALID_LOCK_DURATION);
        assert!(!exists<Vault<AssetType>>(sender), E_VAULT_ALREADY_EXISTS);

        let unlock_time = current_time + lock_duration_seconds;
        
        let locked_coins = coin::withdraw<AssetType>(account, amount);
        
        let vault = Vault<AssetType> {
            locked_coins,
            unlock_time,
            initial_amount: amount,
            lock_duration: lock_duration_seconds,
        };
        
        move_to<Vault<AssetType>>(account, vault);

        event::emit(DepositEvent {
            owner: sender,
            amount,
            unlock_time,
            lock_duration: lock_duration_seconds,
        });
    }

    public entry fun withdraw<AssetType>(account: &signer) acquires Vault {
        let sender = signer::address_of(account);
        let current_time = timestamp::now_seconds();
        
        assert!(exists<Vault<AssetType>>(sender), E_VAULT_NOT_FOUND);
        
        let vault = borrow_global<Vault<AssetType>>(sender);
        assert!(current_time >= vault.unlock_time, E_NOT_UNLOCKED);
        
        let Vault { 
            locked_coins, 
            unlock_time: _, 
            initial_amount: _, 
            lock_duration: _ 
        } = move_from<Vault<AssetType>>(sender);
        
        let amount = coin::value(&locked_coins);
        coin::deposit<AssetType>(sender, locked_coins);

        event::emit(WithdrawEvent {
            owner: sender,
            amount,
            withdrawn_at: current_time,
        });
    }

    #[view]
    public fun get_vault_info<AssetType>(owner: address): (u64, u64, u64, u64) acquires Vault {
        if (!exists<Vault<AssetType>>(owner)) {
            return (0, 0, 0, 0)
        };
        
        let vault = borrow_global<Vault<AssetType>>(owner);
        let balance = coin::value(&vault.locked_coins);
        (balance, vault.unlock_time, vault.initial_amount, vault.lock_duration)
    }

    #[view]
    public fun is_unlocked<AssetType>(owner: address): bool acquires Vault {
        if (!exists<Vault<AssetType>>(owner)) {
            return false
        };
        
        let vault = borrow_global<Vault<AssetType>>(owner);
        let current_time = timestamp::now_seconds();
        current_time >= vault.unlock_time
    }

    #[view]
    public fun get_claimable_amount<AssetType>(owner: address): u64 acquires Vault {
        if (is_unlocked<AssetType>(owner)) {
            let (balance, _, _, _) = get_vault_info<AssetType>(owner);
            balance
        } else {
            0
        }
    }

    #[view]
    public fun vault_exists<AssetType>(owner: address): bool {
        exists<Vault<AssetType>>(owner)
    }
}