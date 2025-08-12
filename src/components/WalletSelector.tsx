import { useWallet } from '@aptos-labs/wallet-adapter-react'
import { Wallet } from 'lucide-react'

export default function WalletSelector() {
  const { connect, disconnect, connected, wallets } = useWallet()

  if (connected) {
    return (
      <button 
        onClick={disconnect}
        className="wallet-button disconnect"
      >
        <Wallet size={20} />
        Disconnect Wallet
      </button>
    )
  }

  return (
    <div className="wallet-selector">
      <h3>Choose a wallet to connect</h3>
      <div className="wallet-list">
        {wallets.map((wallet) => (
          <button
            key={wallet.name}
            onClick={() => connect(wallet.name)}
            className="wallet-option"
            disabled={!wallet.readyState}
          >
            <img 
              src={wallet.icon} 
              alt={wallet.name} 
              className="wallet-icon"
            />
            <span>{wallet.name}</span>
            {!wallet.readyState && (
              <span className="not-installed">(Not Available)</span>
            )}
          </button>
        ))}
      </div>
      
      {wallets.length === 0 && (
        <p className="no-wallets">
          No Aptos wallets detected. Please install a wallet like Petra or Martian.
        </p>
      )}
    </div>
  )
}