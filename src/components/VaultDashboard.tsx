import { useState } from 'react'
import { Lock, TrendingUp } from 'lucide-react'
import DepositForm from './DepositForm'
import VaultInfo from './VaultInfo'
import ClaimButton from './ClaimButton'
import TransactionHistory from './TransactionHistory'

interface VaultData {
  balance: number
  unlockTime: number
  initialDeposit: number
  lockDuration: number
}

interface VaultDashboardProps {
  vaultData: VaultData | null
  onVaultUpdate: () => void
}

export default function VaultDashboard({ vaultData, onVaultUpdate }: VaultDashboardProps) {
  const [isDepositing, setIsDepositing] = useState(false)

  const hasActiveVault = vaultData && vaultData.balance > 0
  const currentTime = Math.floor(Date.now() / 1000)
  const isUnlocked = hasActiveVault && currentTime >= vaultData.unlockTime

  return (
    <div className="vault-dashboard">
      <div className="dashboard-header">
        <h2>Your Vault Dashboard</h2>
        <p>Manage your time-locked savings</p>
      </div>

      <div className="dashboard-grid">
        {hasActiveVault ? (
          <>
            <VaultInfo vaultData={vaultData} />
            
            <div className="vault-actions">
              <h3>Actions</h3>
              {isUnlocked ? (
                <ClaimButton 
                  vaultData={vaultData}
                  onClaim={onVaultUpdate}
                />
              ) : (
                <div className="locked-info">
                  <Lock size={24} />
                  <p>Vault is locked until unlock time</p>
                  <p className="unlock-countdown">
                    Time remaining: {Math.max(0, vaultData.unlockTime - currentTime)} seconds
                  </p>
                </div>
              )}
              
              <div className="info-message">
                <p>Note: Only one vault per address is allowed. To create a new vault, withdraw your current funds first.</p>
              </div>
            </div>
          </>
        ) : (
          <div className="no-vault">
            <div className="no-vault-content">
              <TrendingUp size={48} />
              <h3>No Active Vault</h3>
              <p>Create your first time-locked vault to start earning</p>
              <button 
                onClick={() => setIsDepositing(true)}
                className="primary-button"
                disabled={isDepositing}
              >
                <Lock size={20} />
                Create Vault
              </button>
            </div>
          </div>
        )}

        {isDepositing && (
          <DepositForm 
            onDeposit={onVaultUpdate}
            onCancel={() => setIsDepositing(false)}
          />
        )}
      </div>

      <TransactionHistory />
    </div>
  )
}