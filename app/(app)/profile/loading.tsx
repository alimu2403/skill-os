export default function ProfileLoading() {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F7F5F0', padding: '24px' }}>
      <style>{`@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
      <div style={{ maxWidth: 720, margin: '0 auto' }}>
        <div style={{ height: 24, width: '30%', borderRadius: 8, marginBottom: 32, ...shimmer }} />
        {[120, 180, 240, 56].map((h, i) => (
          <div key={i} style={{ height: h, borderRadius: 20, marginBottom: 20, ...shimmer }} />
        ))}
      </div>
    </div>
  )
}

const shimmer = {
  background: 'linear-gradient(90deg,#EDEAE4 0%,#F7F5F0 50%,#EDEAE4 100%)',
  backgroundSize: '200% 100%',
  animation: 'shimmer 1.4s infinite',
} as const
