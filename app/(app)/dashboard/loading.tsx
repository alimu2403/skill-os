export default function DashboardLoading() {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F7F5F0', padding: '24px' }}>
      <style>{`@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
      <div style={{ maxWidth: 960, margin: '0 auto' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
          <div style={{ height: 24, width: 100, borderRadius: 8, ...s }} />
          <div style={{ height: 28, width: 120, borderRadius: 100, ...s }} />
        </div>
        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: 20 }}>
          {[1,2,3].map(i => <div key={i} style={{ height: 130, borderRadius: 20, ...s }} />)}
        </div>
        {/* Mission card */}
        <div style={{ height: 180, borderRadius: 20, marginBottom: 20, background: 'linear-gradient(90deg,#2A2724 0%,#3D3935 50%,#2A2724 100%)', backgroundSize: '200% 100%', animation: 'shimmer 1.4s infinite' }} />
        {/* 2-col */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          {[1,2].map(i => <div key={i} style={{ height: 240, borderRadius: 20, ...s }} />)}
        </div>
      </div>
    </div>
  )
}

const s = {
  background: 'linear-gradient(90deg,#EDEAE4 0%,#F7F5F0 50%,#EDEAE4 100%)',
  backgroundSize: '200% 100%',
  animation: 'shimmer 1.4s infinite',
} as const
