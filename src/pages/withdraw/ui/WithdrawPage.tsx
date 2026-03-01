import { CreateWithdrawalForm } from '@/features/create-withdrawal'

export const WithdrawPage = () => {
  return (
    <section className='space-y-6'>
      <header className='space-y-2'>
        <h1 className='text-2xl font-semibold tracking-tight text-teal-700 sm:text-3xl'>
          Withdraw USDT
        </h1>

        <p className='max-w-xl text-sm text-slate-600'>
          Submit a withdrawal request.
        </p>
      </header>

      <CreateWithdrawalForm />
    </section>
  )
}
