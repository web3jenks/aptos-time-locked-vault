import { useWallet } from '@aptos-labs/wallet-adapter-react'
import { useState, useEffect, useCallback } from 'react'
import { Aptos, AptosConfig, Network } from '@aptos-labs/ts-sdk'
import WalletSelector from './components/WalletSelector'
import VaultDashboard from './components/VaultDashboard'
import './App.css'

const aptosConfig = new AptosConfig({ network: Network.TESTNET })
const aptos = new Aptos(aptosConfig)

function App() {
  const { connected, account, network } = useWallet()
  const [vaultData, setVaultData] = useState<{
    balance: number
    unlockTime: number
    initialDeposit: number
    lockDuration: number
  } | null>(null)

  const fetchVaultData = useCallback(async () => {
    if (!account?.address) return
    
    try {
      const response = await aptos.view({
        payload: {
          function: "vault_addr::time_locked_vault::get_vault_info" as `${string}::${string}::${string}`,
          functionArguments: [account.address],
          typeArguments: ["0x1::aptos_coin::AptosCoin"]
        }
      })
      
      const [balance, unlockTime, initialDeposit, lockDuration] = response as [string, string, string, string]
      
      setVaultData({
        balance: Number(balance),
        unlockTime: Number(unlockTime),
        initialDeposit: Number(initialDeposit),
        lockDuration: Number(lockDuration)
      })
    } catch (error) {
      console.error('Error fetching vault data:', error)
      setVaultData(null)
    }
  }, [account?.address])

  useEffect(() => {
    if (connected && account?.address) {
      fetchVaultData()
    }
  }, [connected, account, fetchVaultData])

  return (
    <div className="app">
      <header className="app-header">
        <h1>🔒 Aptos Time-Locked Vault</h1>
        <p>Secure your APT with time-based locks</p>
      </header>

      <main className="app-main">
        {!connected ? (
          <div className="connect-section">
            <h2>Connect Your Wallet</h2>
            <p>Connect your Aptos wallet to start using the time-locked vault</p>
            <WalletSelector />
          </div>
        ) : (
          <VaultDashboard 
            vaultData={vaultData}
            onVaultUpdate={fetchVaultData}
          />
        )}
      </main>

      {connected && (
        <footer className="app-footer">
          <p>Connected to: {network?.name || 'Unknown'}</p>
          <p>Address: {account?.address?.toString()}</p>
        </footer>
      )}
    </div>
  )
}

export default App
