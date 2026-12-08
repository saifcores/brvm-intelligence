import { useOutletContext } from 'react-router-dom'
import { DataTable, EmptyState } from '../../../components/ui'
import { getProfile } from '../../../mocks/companies'
import styles from '../companies.module.css'

type Ctx = { ticker: string }

export function EtatsTab() {
  const { ticker } = useOutletContext<Ctx>()
  const profile = getProfile(ticker)

  if (profile.statements.length === 0) {
    return (
      <EmptyState
        title="États financiers indisponibles"
        description="Les comptes publiés pour cette société ne sont pas encore dans le jeu de démonstration."
      />
    )
  }

  return (
    <div className={styles.section}>
      <div>
        <h2 className={styles.sectionTitle}>États financiers</h2>
        <p className={styles.cardMeta}>
          Annuel · 5 exercices · montants en milliards de FCFA sauf BPA/DPA
        </p>
      </div>
      <DataTable
        caption="États financiers annuels"
        getRowKey={(row) => String(row.year)}
        columns={[
          {
            key: 'year',
            header: 'Exercice',
            render: (row) => row.year,
          },
          {
            key: 'revenue',
            header: 'CA',
            align: 'right',
            render: (row) => row.revenue,
          },
          {
            key: 'ebit',
            header: 'REX',
            align: 'right',
            render: (row) => row.ebit,
          },
          {
            key: 'netIncome',
            header: 'RN',
            align: 'right',
            render: (row) => row.netIncome,
          },
          {
            key: 'equity',
            header: 'CP',
            align: 'right',
            render: (row) => row.equity,
          },
          {
            key: 'eps',
            header: 'BPA',
            align: 'right',
            render: (row) => row.eps,
          },
          {
            key: 'dps',
            header: 'DPA',
            align: 'right',
            render: (row) => row.dps,
          },
        ]}
        rows={profile.statements}
      />
    </div>
  )
}
