export default function SessionLoading() {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F7F5F0' }}>
      <style>{`@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}@keyframes pulse{0%,100%{opacity:1}50%{opacity:.5}}`}</style>
      {/* Header skeleton */}
      <div style={{ height: 56, borderBottom: '1px solid #E4E0D8', display: 'flex', alignItems: 'center', padding: '0 24px', justifyContent: 'space-between' }}>
        <div style={{ height: 16, width: 80, borderRadius: 8, ...s }} />
        <div style={{ height: 20, width: 80, borderRadius: 8, ...s }} />
        <div style={{ height: 16, width: 80, borderRadius: 8, ...s }} />
      </div>
      {/* Progress dots */}
      <div style={{ maxWidth: 760, margin: '0 auto', padding: '20px 24px 0' }}>
        <div style={{ display: 'flex', gap: 4, alignItems: 'center', marginBottom: 32 }}>
          {[1,2,3,4,5,6].map(i => <div key={i} style={{ height: 8, flex: i < 6 ? 1 : 'none', width: i === 6 ? 8 : undefined, borderRadius: 100, ...s }} />)}
        </div>
        {/* Title */}
        <div style={{ height: 16, width: '30%', borderRadius: 8, marginBottom: 16, ...s }} />
        <div style={{ height: 36, width: '70%', borderRadius: 8, marginBottom: 8, ...s }} />
        <div style={{ height: 20, width: '50%', borderRadius: 8, marginBottom: 40, ...s }} />
        {/* Paragraphs */}
        {[1,2,3].map(i => (
          <div key={i} style={{ marginBottom: 20 }}>
            <div style={{ height: 16, borderRadius: 6, marginBottom: 8, ...s }} />
            <div style={{ height: 16, width: '90%', borderRadius: 6, marginBottom: 8, ...s }} />
            <div style={{ height: 16, width: '75%', borderRadius: 6, ...s }} />
          </div>
        ))}
        {/* Insight callout */}
        <div style={{ height: 100, borderRadius: 16, backgroundColor: '#2A2724', marginBottom: 36, animation: 'pulse 1.4s infinite' }} />
        {/* Button */}
        <div style={{ height: 52, borderRadius: 14, ...s }} />
      </div>
    </div>
  )
}

const s = {
  background: 'linear-gradient(90deg,#EDEAE4 0%,#F7F5F0 50%,#EDEAE4 100%)',
  backgroundSize: '200% 100%',
  animation: 'shimmer 1.4s infinite',
} as const
