import { useState, useEffect, useCallback } from 'react'
import { useWallet } from '@aptos-labs/wallet-adapter-react'
import { Aptos, AptosConfig, Network } from '@aptos-labs/ts-sdk'
import { History, ArrowDownCircle, ArrowUpCircle, Clock, ExternalLink } from 'lucide-react'

const aptosConfig = new AptosConfig({ network: Network.TESTNET })
const aptos = new Aptos(aptosConfig)

interface Transaction {
  version: string
  timestamp: string
  type: 'deposit' | 'claim'
  amount: number
  hash: string
}

export default function TransactionHistory() {
  const { account } = useWallet()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const fetchTransactionHistory = useCallback(async () => {
    if (!account?.address) return

    setLoading(true)
    setError('')

    try {
      // Get account transactions
      const accountTransactions = await aptos.getAccountTransactions({
        accountAddress: account.address,
        options: {
          limit: 50
        }
      })

      const vaultTransactions: Transaction[] = []

      for (const tx of accountTransactions) {
        if (tx.type === 'user_transaction') {
          const userTx = tx as { 
            version: string, 
            timestamp: string, 
            hash: string, 
            payload?: { function?: string }, 
            events?: Array<{ type: string, data: { amount: string } }>
          }
          
          // Check if this is a vault-related transaction
          const isVaultTx = userTx.payload?.function?.includes('time_locked_vault')
          
          if (isVaultTx && userTx.events) {
            for (const event of userTx.events) {
              if (event.type.includes('DepositEvent')) {
                vaultTransactions.push({
                  version: userTx.version,
                  timestamp: userTx.timestamp,
                  type: 'deposit',
                  amount: parseInt(event.data.amount) / 100000000, // Convert from octas to APT
                  hash: userTx.hash
                })
              } else if (event.type.includes('ClaimEvent')) {
                vaultTransactions.push({
                  version: userTx.version,
                  timestamp: userTx.timestamp,
                  type: 'claim',
                  amount: parseInt(event.data.amount) / 100000000, // Convert from octas to APT
                  hash: userTx.hash
                })
              }
            }
          }
        }
      }

      setTransactions(vaultTransactions)
    } catch (error) {
      console.error('Error fetching transaction history:', error)
      setError('Failed to load transaction history')
    } finally {
      setLoading(false)
    }
  }, [account?.address])

  useEffect(() => {
    if (account?.address) {
      fetchTransactionHistory()
    }
  }, [account, fetchTransactionHistory])

  const formatDate = (timestamp: string) => {
    return new Date(parseInt(timestamp) / 1000).toLocaleString()
  }

  const getExplorerUrl = (hash: string) => {
    return `https://explorer.aptoslabs.com/txn/${hash}?network=testnet`
  }

  return (
    <div className="transaction-history">
      <div className="history-header">
        <h3>
          <History size={20} />
          Transaction History
        </h3>
        <button 
          onClick={fetchTransactionHistory}
          className="refresh-button"
          disabled={loading}
        >
          {loading ? 'Loading...' : 'Refresh'}
        </button>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {loading ? (
        <div className="loading-state">
          <div className="spinner" />
          <p>Loading transaction history...</p>
        </div>
      ) : transactions.length === 0 ? (
        <div className="empty-state">
          <Clock size={32} />
          <p>No transactions found</p>
          <p className="empty-subtitle">Your vault transactions will appear here</p>
        </div>
      ) : (
        <div className="transaction-list">
          {transactions.map((tx) => (
            <div key={tx.version} className="transaction-item">
              <div className="transaction-icon">
                {tx.type === 'deposit' ? (
                  <ArrowDownCircle size={20} className="deposit" />
                ) : (
                  <ArrowUpCircle size={20} className="claim" />
                )}
              </div>
              
              <div className="transaction-details">
                <div className="transaction-main">
                  <span className="transaction-type">
                    {tx.type === 'deposit' ? 'Deposit' : 'Claim'}
                  </span>
                  <span className="transaction-amount">
                    {tx.type === 'deposit' ? '+' : '-'}{tx.amount.toFixed(4)} APT
                  </span>
                </div>
                
                <div className="transaction-meta">
                  <span className="transaction-date">
                    {formatDate(tx.timestamp)}
                  </span>
                  <a 
                    href={getExplorerUrl(tx.hash)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="explorer-link"
                  >
                    <ExternalLink size={14} />
                    View on Explorer
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}