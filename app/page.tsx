import { WithdrawPage } from '@/pages/withdraw'

export default function Home() {
  return (
    <div className='relative flex min-h-screen items-center justify-center px-4 py-10 sm:px-6'>
      <div className='pointer-events-none absolute inset-0 overflow-hidden'>
        <div className='absolute -top-24 -left-20 h-72 w-72 rounded-full bg-emerald-200/45 blur-3xl' />
        <div className='absolute -right-24 top-12 h-80 w-80 rounded-full bg-sky-200/45 blur-3xl' />
      </div>

      <main className='relative w-full max-w-2xl animate-[fade-up_420ms_ease-out] rounded-3xl border border-white/80 bg-white/92 p-6 shadow-[0_24px_70px_-35px_rgba(15,23,42,0.55)] backdrop-blur sm:p-8'>
        <WithdrawPage />
      </main>
    </div>
  )
}
