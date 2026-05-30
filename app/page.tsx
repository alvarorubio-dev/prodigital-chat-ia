import FloatingChatWidget from '@/components/FloatingChatWidget';

export default function Home() {
  return (
    <main
      style={{
        maxWidth: 1280,
        margin: '0 auto',
        padding: '2rem',
        textAlign: 'center',
      }}
    >
      <FloatingChatWidget />
    </main>
  );
}
