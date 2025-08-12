import { useState } from 'react'
import { useWallet } from '@aptos-labs/wallet-adapter-react'
import { Unlock, Coins, CheckCircle } from 'lucide-react'

interface VaultData {
  balance: number
  unlockTime: number
  initialDeposit: number
  lockDuration: number
}

interface ClaimButtonProps {
  vaultData: VaultData
  onClaim: () => void
}

export default function ClaimButton({ vaultData, onClaim }: ClaimButtonProps) {
  const { signAndSubmitTransaction } = useWallet()
  const [isClaiming, setIsClaiming] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleClaim = async () => {
    setIsClaiming(true)
    setError('')
    setSuccess(false)

    try {
      const transaction = {
        data: {
          function: "vault_addr::time_locked_vault::withdraw" as `${string}::${string}::${string}`,
          functionArguments: [],
          typeArguments: ["0x1::aptos_coin::AptosCoin"]
        }
      }

      const response = await signAndSubmitTransaction(transaction)
      console.log('Claim transaction submitted:', response)
      
      // Wait a bit for the transaction to be processed
      await new Promise(resolve => setTimeout(resolve, 3000))
      
      setSuccess(true)
      onClaim()
      
      // Hide success message after 3 seconds
      setTimeout(() => setSuccess(false), 3000)
    } catch (error) {
      console.error('Claim failed:', error)
      setError('Claim transaction failed. Please try again.')
    } finally {
      setIsClaiming(false)
    }
  }

  const claimableAmount = vaultData.balance / 100000000 // Convert from octas to APT

  return (
    <div className="claim-section">
      <div className="claim-info">
        <h4>
          <Unlock size={20} />
          Ready to Claim
        </h4>
        <p>Your vault has been unlocked and is ready for withdrawal.</p>
        
        <div className="claimable-amount">
          <Coins size={24} />
          <span className="amount">{claimableAmount.toFixed(4)} APT</span>
        </div>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {success && (
        <div className="success-message">
          <CheckCircle size={16} />
          Successfully claimed {claimableAmount.toFixed(4)} APT!
        </div>
      )}

      <button
        onClick={handleClaim}
        disabled={isClaiming}
        className="claim-button primary-button"
      >
        {isClaiming ? (
          <>
            <div className="spinner" />
            Claiming...
          </>
        ) : (
          <>
            <Unlock size={20} />
            Claim {claimableAmount.toFixed(4)} APT
          </>
        )}
      </button>

      <div className="claim-warning">
        <p>⚠️ This will withdraw all funds and close your vault.</p>
      </div>
    </div>
  )
}