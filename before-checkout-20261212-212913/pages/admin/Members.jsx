import { CircleUserRound } from 'lucide-react'
import { List, Row, Confirm } from '../../components/dashboard/Kit'
import { save, toggle } from '../../services/garage'
export default function Members({ d }) {
  const { db, users } = d
  return (
    <List
      items={users}
      searchBy={(u) => [u.name, u.email, u.role].join(' ')}
      filters={{
        Active: (u) => !db.blocked.includes(u.id),
        Suspended: (u) => db.blocked.includes(u.id),
      }}
      render={(u) => {
        const blocked = db.blocked.includes(u.id)
        return (
          <Row
            key={u.id}
            name={u.name}
            info={u.email}
            detail={u.role}
            icon={<CircleUserRound size={33} />}
            status={blocked ? 'Suspended' : 'Active'}
          >
            {u.role !== 'admin' && (
              <Confirm
                label={blocked ? 'Restore access' : 'Suspend'}
                question={
                  (blocked ? 'Restore' : 'Block') + ' future sign-ins for ' + u.email + ' in this demo?'
                }
                onConfirm={() => save({ blocked: toggle(db.blocked, u.id) })}
              />
            )}
          </Row>
        )
      }}
    />
  )
}
