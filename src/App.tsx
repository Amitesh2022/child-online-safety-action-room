import { useState } from 'react'
import type { FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { NavLink, Route, Routes } from 'react-router-dom'
import './App.css'
import './forms.css'

type Evidence = { id: number; title: string; owner: string; status: 'Draft' | 'Review' | 'Approved'; priority: 'Low' | 'Medium' | 'High' }
const api = '/api/items'

async function readEvidence(): Promise<Evidence[]> {
  const response = await fetch(api)
  if (!response.ok) throw new Error('The evidence service is unavailable.')
  return response.json()
}

async function createEvidence(item: Omit<Evidence, 'id'>): Promise<Evidence> {
  const response = await fetch(api, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(item) })
  if (!response.ok) throw new Error('The evidence could not be saved.')
  return response.json()
}

async function advanceEvidence(item: Evidence): Promise<Evidence> {
  const status = item.status === 'Draft' ? 'Review' : 'Approved'
  const response = await fetch(`${api}/${item.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...item, status }) })
  if (!response.ok) throw new Error('The safety action could not be updated.')
  return response.json()
}

function Register() {
  const cache = useQueryClient()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const { data = [], isPending, error } = useQuery({ queryKey: ['evidence'], queryFn: readEvidence })
  const save = useMutation({ mutationFn: createEvidence, onSuccess: () => { cache.invalidateQueries({ queryKey: ['evidence'] }); setOpen(false) } })
  const advance = useMutation({ mutationFn: advanceEvidence, onSuccess: () => cache.invalidateQueries({ queryKey: ['evidence'] }) })
  const visible = data.filter((item) => `${item.title} ${item.owner} ${item.status}`.toLowerCase().includes(query.toLowerCase())).sort((a, b) => a.title.localeCompare(b.title))
  const approved = data.filter((item) => item.status === 'Approved').length
  const high = data.filter((item) => item.priority === 'High').length

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    save.mutate({ title: String(values.get('title')), owner: String(values.get('owner')), status: 'Draft', priority: String(values.get('priority')) as Evidence['priority'] })
  }

  return <main>
    <header className="hero"><div><span className="eyebrow">Safer digital services for children across Europe</span><h1>Child Online Safety Action Room</h1><p>Assess online risks, assign safety owners and follow protective action from review to completion.</p></div><button className="primary" onClick={() => setOpen(!open)}>{open ? 'Close form' : 'Add safety action'}</button></header>
    <section className="metrics" aria-label="Safety action summary"><article><span>Actions tracked</span><strong>{isPending ? '…' : data.length}</strong><small>Shared safety service</small></article><article><span>Approved</span><strong>{approved}</strong><small>Action completed</small></article><article><span>High priority</span><strong>{high}</strong><small>Needs urgent review</small></article></section>
    {open && <form className="panel form" onSubmit={submit}><h2>Add a safety action</h2><label>Risk or platform feature<input required name="title" placeholder="Example: Age-check rollout" /></label><label>Responsible safety team<input required name="owner" placeholder="Example: Platform Safety Office" /></label><label>Priority<select name="priority"><option>High</option><option>Medium</option><option>Low</option></select></label><button className="primary" disabled={save.isPending}>{save.isPending ? 'Saving…' : 'Save safety action'}</button>{save.error && <p role="alert">{save.error.message}</p>}</form>}
    <section className="panel"><div className="panel-title"><h2>Safety action pipeline</h2><span>{error ? 'Connection problem' : 'Live API data'}</span></div><label className="search">Find a safety action<input aria-label="Find a safety action" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by risk, team or status" /></label>{error && <p role="alert">{error.message}</p>}{!isPending && !error && visible.length === 0 && <p>No safety actions match this view.</p>}{visible.map((item) => <div className="row" key={item.id}><span className={`dot ${item.status === 'Approved' ? '' : 'degraded'}`} /><div><b>{item.title}</b><small>{item.owner} · {item.status}</small></div><strong>{item.priority}</strong>{item.status !== 'Approved' && <button className="secondary" disabled={advance.isPending} onClick={() => advance.mutate(item)}>Move to {item.status === 'Draft' ? 'review' : 'approved'}</button>}</div>)}</section>
  </main>
}

function About() { return <main><header className="hero"><div><span className="eyebrow">Why it matters</span><h1>Fair safety actions teams can coordinate</h1></div></header><section className="panel prose"><h2>A clear path from digital risk to protective action</h2><p>Teams can see who owns a safety action, where delivery stands and what needs attention before the next milestone.</p></section></main> }

export default function App() { return <div className="shell"><nav><b>SafeWeb<span>/safety actions</span></b><div><NavLink to="/">Actions</NavLink><NavLink to="/about">About</NavLink></div></nav><Routes><Route path="/" element={<Register />} /><Route path="/about" element={<About />} /></Routes></div> }
