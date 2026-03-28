export default function AnalyticsLoading() {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F7F5F0', padding: '24px' }}>
      <style>{`@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
      <div style={{ maxWidth: 960, margin: '0 auto' }}>
        <div style={{ height: 28, width: '40%', borderRadius: 8, marginBottom: 32, ...shimmer }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: 20 }}>
          {[1,2,3].map(i => <div key={i} style={{ height: 100, borderRadius: 20, ...shimmer }} />)}
        </div>
        <div style={{ height: 280, borderRadius: 20, marginBottom: 20, ...shimmer }} />
        <div style={{ height: 200, borderRadius: 20, ...shimmer }} />
      </div>
    </div>
  )
}

const shimmer = {
  background: 'linear-gradient(90deg,#EDEAE4 0%,#F7F5F0 50%,#EDEAE4 100%)',
  backgroundSize: '200% 100%',
  animation: 'shimmer 1.4s infinite',
} as const
