import { useState } from 'react'
import { Link, Navigate, useLocation, useSearchParams } from 'react-router'
import { useAuth } from '../../context/AuthContext.js'
import { demos, demoPassword, destination } from '../../services/demoAuth.js'
import Button from '../../components/ui/Button.jsx'
import Input from '../../components/ui/Input.jsx'
import cover from '../../assets/images/porsche-hero.png'

const outline = 'block rounded-lg border border-graphite text-center font-semibold py-3 hover:bg-carbon'

export default function Access({ register = false }) {
    const { user, signIn, signUp } = useAuth()
    const [params] = useSearchParams()
    const { search } = useLocation()
    const sellerPath = params.get('next') === '/seller/add-car' || params.get('next') === '/seller'
    const [values, setValues] = useState({
        name: '', email: '', password: '', confirm: '', role: sellerPath ? 'seller' : 'buyer',
    })
    const [pending, setPending] = useState(false)
    const [error, setError] = useState('')
    const [help, setHelp] = useState(false)

    if (user) return <Navigate replace to={destination(user.role, params)} />

    function change(field, value) {
        setValues(previous => ({ ...previous, [field]: value }))
        setError('')
    }

    async function submit(event) {
        event.preventDefault()
        if (pending) return
        setPending(true)
        setError('')
        try {
            if (register) await signUp(values)
            else await signIn(values.email, values.password)
        } catch (problem) {
            setError(problem instanceof DOMException ? 'Session storage is unavailable in this tab.' : problem.message)
            setPending(false)
        }
    }

    return (
        <section className="mx-auto grid max-w-[1344px] items-start gap-12 px-5 py-10 lg:grid-cols-[minmax(0,480px)_1fr] lg:px-14 lg:py-16">
            <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-racing">{register ? 'New account' : 'Your garage'}</p>
                <h1 className="my-4 font-heading text-4xl font-bold tracking-tight sm:text-6xl">{register ? 'Join Mazad.' : 'Welcome back.'}</h1>
                <p className="mb-6 text-sm leading-relaxed text-steel">
                    {sellerPath ? 'Use a seller account to continue to your listing.' :
                        params.has('car') ? 'Sign in as a buyer to return to your vehicle.' :
                        'Follow your bids or manage your garage.'}
                </p>
                <form onSubmit={submit} className="flex flex-col gap-4">
                    {register && (
                        <>
                            <fieldset>
                                <legend className="mb-2 text-sm font-semibold">Account type</legend>
                                <div className="grid grid-cols-2 gap-3">
                                    {['buyer', 'seller'].map(role => (
                                        <label key={role} className={`cursor-pointer rounded-lg border px-4 py-3 capitalize ${values.role === role ? 'border-racing' : 'border-graphite'}`}>
                                            <input type="radio" name="role" className="mr-2 accent-racing" checked={values.role === role}
                                                onChange={() => change('role', role)} />{role}
                                        </label>
                                    ))}
                                </div>
                            </fieldset>
                            <Input id="name" label={values.role === 'buyer' ? 'Full name' : 'Seller or dealership name'}
                                placeholder="Display name" value={values.name} onChange={event => change('name', event.target.value)} required />
                        </>
                    )}
                    <Input id="email" type="email" label="Email" placeholder="driver@example.test" required
                        value={values.email} onChange={event => change('email', event.target.value)} />
                    <Input id="password" type="password" label="Password" placeholder={register ? '8 or more characters' : 'Demo password'}
                        required value={values.password} onChange={event => change('password', event.target.value)} />
                    {register && <Input id="confirm" type="password" label="Confirm password" required
                        value={values.confirm} onChange={event => change('confirm', event.target.value)} />}
                    {error && <p role="alert" className="text-sm text-danger">{error}</p>}
                    <p className="text-xs leading-relaxed text-steel">Local demo only. Use fictional details and a test password. New accounts last for this tab session.</p>
                    <Button type="submit" disabled={pending}>{pending ? 'Please wait…' : register ? 'Create Account' : 'Sign In'}</Button>
                    <Link className={outline} to={(register ? '/login' : '/register') + search}>
                        {register ? 'Already registered? Sign in' : 'Create an Account'}
                    </Link>
                </form>
                {!register && (
                    <div className="mt-5">
                        <button type="button" aria-expanded={help} onClick={() => setHelp(!help)} className="text-sm text-racing">Forgot password?</button>
                        {help && <p className="mt-2 text-sm text-steel">Email recovery is unavailable in this demo. Select a preset account below or register a new test email.</p>}
                        <div className="mt-5 rounded-xl border border-graphite bg-carbon p-4">
                            <p className="text-sm font-semibold">Fill demo credentials</p>
                            <div className="mt-3 grid grid-cols-3 gap-2">
                                {demos.map(account => (
                                    <button key={account.id} type="button" disabled={pending}
                                        className="cursor-pointer rounded-md border border-graphite bg-night py-2 text-sm font-semibold capitalize hover:border-racing"
                                        onClick={() => {
                                            setValues(previous => ({ ...previous, email: account.email, password: demoPassword }))
                                            setError('')
                                        }}>{account.role}</button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
            <div className="relative hidden overflow-hidden rounded-xl lg:block">
                <img src={cover} alt="" className="h-[min(76vh,740px)] min-h-[540px] w-full object-cover" />
                <div className="absolute inset-0 bg-linear-to-b from-night/65 via-transparent to-transparent" />
                <p className="absolute left-8 top-8 font-heading text-3xl font-bold tracking-tight">DISCOVER. BID. DRIVE.</p>
            </div>
        </section>
    )
}
