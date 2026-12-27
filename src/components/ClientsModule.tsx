import { useEffect, useRef, useState } from 'react'
import type { FormEvent, PropsWithChildren } from 'react'

type ClientStatus = 'Active' | 'Inactive'

export type ClientRecord = {
  id: string
  name: string
  company: string
  email: string
  status: ClientStatus
}

type ClientFormValues = Omit<ClientRecord, 'id'>

type ClientDialogState =
  | { type: 'add' }
  | { type: 'edit'; client: ClientRecord }
  | { type: 'delete'; client: ClientRecord }
  | null

const primaryButtonClass =
  'inline-flex items-center justify-center rounded-lg bg-[#F97316] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F97316]'

const secondaryButtonClass =
  'inline-flex items-center justify-center rounded-lg border border-white/10 px-4 py-2.5 text-sm font-semibold text-[#D9CFC4] transition hover:border-white/20 hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F97316]'

const inputClass =
  'mt-1.5 w-full rounded-lg border border-white/10 bg-[#171513] px-3.5 py-2.5 text-sm text-[#F4EEE6] outline-none placeholder:text-[#71675E] focus:border-[#F97316]/60 focus:ring-2 focus:ring-[#F97316]/20'

function useModalDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()

    return () => {
      if (dialog?.open) dialog.close()
    }
  }, [])

  return dialogRef
}

type ModalDialogProps = PropsWithChildren<{
  titleId: string
  descriptionId?: string
  role?: 'dialog' | 'alertdialog'
  onClose: () => void
}>

function ModalDialog({
  children,
  titleId,
  descriptionId,
  role = 'dialog',
  onClose,
}: ModalDialogProps) {
  const dialogRef = useModalDialog()

  return (
    <dialog
      ref={dialogRef}
      role={role}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      className="m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-2xl border border-white/10 bg-[#211C18] p-0 text-[#F4EEE6] shadow-2xl backdrop:bg-black/70"
    >
      {children}
    </dialog>
  )
}

type ClientFormDialogProps = {
  client?: ClientRecord
  onClose: () => void
  onSave: (client: ClientRecord) => void
}

function ClientFormDialog({
  client,
  onClose,
  onSave,
}: ClientFormDialogProps) {
  const [values, setValues] = useState<ClientFormValues>(() => ({
    name: client?.name ?? '',
    company: client?.company ?? '',
    email: client?.email ?? '',
    status: client?.status ?? 'Active',
  }))
  const [error, setError] = useState('')

  const updateValue = <K extends keyof ClientFormValues>(
    key: K,
    value: ClientFormValues[K],
  ) => {
    setValues((current) => ({ ...current, [key]: value }))
    setError('')
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const name = values.name.trim()
    const company = values.company.trim()
    const email = values.email.trim()

    if (!name || !company || !email) {
      setError('Enter a client name, company, and email address.')
      return
    }

    onSave({
      id: client?.id ?? crypto.randomUUID(),
      name,
      company,
      email,
      status: values.status,
    })
    onClose()
  }

  const isEditing = client !== undefined

  return (
    <ModalDialog titleId="client-form-title" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-5">
          <div>
            <h2 id="client-form-title" className="text-xl font-semibold">
              {isEditing ? 'Edit client' : 'Add client'}
            </h2>
            <p className="mt-1 text-sm text-[#9D9389]">
              Enter the client’s contact and account details.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close client form"
            className="rounded-md px-2 py-1 text-xl leading-none text-[#9D9389] hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-[#F97316]"
          >
            ×
          </button>
        </div>

        <div className="space-y-4 px-6 py-5">
          <div>
            <label
              htmlFor="client-name"
              className="text-sm font-medium text-[#D9CFC4]"
            >
              Client name
            </label>
            <input
              autoFocus
              autoComplete="name"
              className={inputClass}
              id="client-name"
              name="name"
              onChange={(event) => updateValue('name', event.target.value)}
              placeholder="Enter client name"
              required
              value={values.name}
            />
          </div>

          <div>
            <label
              htmlFor="client-company"
              className="text-sm font-medium text-[#D9CFC4]"
            >
              Company
            </label>
            <input
              autoComplete="organization"
              className={inputClass}
              id="client-company"
              name="company"
              onChange={(event) => updateValue('company', event.target.value)}
              placeholder="Enter company name"
              required
              value={values.company}
            />
          </div>

          <div>
            <label
              htmlFor="client-email"
              className="text-sm font-medium text-[#D9CFC4]"
            >
              Email
            </label>
            <input
              autoComplete="email"
              className={inputClass}
              id="client-email"
              name="email"
              onChange={(event) => updateValue('email', event.target.value)}
              placeholder="name@company.com"
              required
              type="email"
              value={values.email}
            />
          </div>

          <div>
            <label
              htmlFor="client-status"
              className="text-sm font-medium text-[#D9CFC4]"
            >
              Status
            </label>
            <select
              className={inputClass}
              id="client-status"
              name="status"
              onChange={(event) =>
                updateValue(
                  'status',
                  event.target.value === 'Inactive' ? 'Inactive' : 'Active',
                )
              }
              value={values.status}
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          {error && (
            <p
              className="text-sm text-red-300"
              id="client-form-error"
              role="alert"
            >
              {error}
            </p>
          )}
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-white/10 px-6 py-5 sm:flex-row sm:justify-end">
          <button
            className={secondaryButtonClass}
            onClick={onClose}
            type="button"
          >
            Cancel
          </button>
          <button className={primaryButtonClass} type="submit">
            {isEditing ? 'Save changes' : 'Add client'}
          </button>
        </div>
      </form>
    </ModalDialog>
  )
}

type DeleteClientDialogProps = {
  client: ClientRecord
  onCancel: () => void
  onConfirm: () => void
}

function DeleteClientDialog({
  client,
  onCancel,
  onConfirm,
}: DeleteClientDialogProps) {
  return (
    <ModalDialog
      descriptionId="delete-client-description"
      onClose={onCancel}
      role="alertdialog"
      titleId="delete-client-title"
    >
      <div className="p-6">
        <h2 id="delete-client-title" className="text-xl font-semibold">
          Delete client?
        </h2>
        <p
          className="mt-2 text-sm leading-6 text-[#9D9389]"
          id="delete-client-description"
        >
          This will remove <span className="font-semibold text-[#F4EEE6]">{client.name}</span> from this
          session. This action cannot be undone.
        </p>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            className={secondaryButtonClass}
            onClick={onCancel}
            type="button"
          >
            Cancel
          </button>
          <button
            className="inline-flex items-center justify-center rounded-lg border border-red-400/30 bg-red-500/10 px-4 py-2.5 text-sm font-semibold text-red-200 transition hover:bg-red-500/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-300"
            onClick={onConfirm}
            type="button"
          >
            Delete client
          </button>
        </div>
      </div>
    </ModalDialog>
  )
}

function ClientStatusBadge({ status }: { status: ClientStatus }) {
  const style =
    status === 'Active'
      ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-300'
      : 'border-white/10 bg-white/5 text-[#B9AFA4]'

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${style}`}
    >
      {status}
    </span>
  )
}

type ClientDirectoryProps = {
  clients: ClientRecord[]
  onEdit: (client: ClientRecord) => void
  onDelete: (client: ClientRecord) => void
}

function ClientDirectory({
  clients,
  onEdit,
  onDelete,
}: ClientDirectoryProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-[#211C18]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <caption className="sr-only">Client directory</caption>
          <thead className="bg-white/[0.03] text-xs uppercase tracking-wider text-[#8D8277]">
            <tr>
              <th className="px-5 py-4 font-medium" scope="col">
                Client Name
              </th>
              <th className="px-5 py-4 font-medium" scope="col">
                Company
              </th>
              <th className="px-5 py-4 font-medium" scope="col">
                Email
              </th>
              <th className="px-5 py-4 font-medium" scope="col">
                Status
              </th>
              <th className="px-5 py-4 text-right font-medium" scope="col">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {clients.map((client) => (
              <tr
                className="border-t border-white/5"
                key={client.id}
              >
                <th
                  className="px-5 py-4 text-left font-semibold text-[#F4EEE6]"
                  scope="row"
                >
                  {client.name}
                </th>
                <td className="px-5 py-4 text-[#B9AFA4]">{client.company}</td>
                <td className="px-5 py-4">
                  <a
                    className="text-[#D9CFC4] underline decoration-white/20 underline-offset-4 hover:text-[#F97316]"
                    href={`mailto:${client.email}`}
                  >
                    {client.email}
                  </a>
                </td>
                <td className="px-5 py-4">
                  <ClientStatusBadge status={client.status} />
                </td>
                <td className="px-5 py-4">
                  <div className="flex justify-end gap-2">
                    <button
                      aria-label={`Edit ${client.name}`}
                      className="rounded-md px-2.5 py-1.5 text-xs font-semibold text-[#D9CFC4] hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-[#F97316]"
                      onClick={() => onEdit(client)}
                      type="button"
                    >
                      Edit
                    </button>
                    <button
                      aria-label={`Delete ${client.name}`}
                      className="rounded-md px-2.5 py-1.5 text-xs font-semibold text-red-300 hover:bg-red-500/10 focus-visible:outline-2 focus-visible:outline-red-300"
                      onClick={() => onDelete(client)}
                      type="button"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

type ClientsModuleProps = {
  clients: ClientRecord[]
  onSaveClient: (client: ClientRecord) => void
  onDeleteClient: (clientId: string) => void
}

export function ClientsModule({
  clients,
  onSaveClient,
  onDeleteClient,
}: ClientsModuleProps) {
  const [search, setSearch] = useState('')
  const [dialog, setDialog] = useState<ClientDialogState>(null)
  const normalizedSearch = search.trim().toLowerCase()
  const filteredClients = clients.filter(
    (client) =>
      client.name.toLowerCase().includes(normalizedSearch) ||
      client.company.toLowerCase().includes(normalizedSearch),
  )

  const confirmDelete = () => {
    if (dialog?.type !== 'delete') return

    onDeleteClient(dialog.client.id)
    setDialog(null)
  }

  return (
    <section aria-labelledby="client-directory-heading" className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3
            className="font-semibold text-[#F4EEE6]"
            id="client-directory-heading"
          >
            Client directory
          </h3>
          <p className="mt-1 text-sm text-[#8D8277]">
            Manage client contact details and account status.
          </p>
        </div>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <label className="relative min-w-0 flex-1 sm:w-64 sm:flex-none">
            <span className="sr-only">Search clients or companies</span>
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8D8277]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <circle cx="10.8" cy="10.8" r="6.8" />
              <path d="m16 16 4 4" strokeLinecap="round" />
            </svg>
            <input
              className="w-full rounded-lg border border-white/10 bg-[#211C18] py-2.5 pl-9 pr-3 text-sm text-[#F4EEE6] outline-none placeholder:text-[#71675E] focus:border-[#F97316]/60 focus:ring-2 focus:ring-[#F97316]/20"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search clients..."
              type="search"
              value={search}
            />
          </label>
          <button
            className={`${primaryButtonClass} w-full shrink-0 sm:w-auto`}
            onClick={() => setDialog({ type: 'add' })}
            type="button"
          >
            <span aria-hidden="true" className="mr-2 text-lg leading-none">
              +
            </span>
            Add Client
          </button>
        </div>
      </div>

      <p className="text-xs text-[#71675E]">
        Client records are temporary and will reset when this page is refreshed.
      </p>

      {filteredClients.length > 0 ? (
        <ClientDirectory
          clients={filteredClients}
          onDelete={(client) => setDialog({ type: 'delete', client })}
          onEdit={(client) => setDialog({ type: 'edit', client })}
        />
      ) : clients.length > 0 ? (
        <div
          className="rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-12 text-center"
          role="status"
        >
          <h4 className="font-semibold text-[#F4EEE6]">
            No matching clients
          </h4>
          <p className="mt-2 text-sm text-[#9D9389]">
            Try a different client or company name.
          </p>
        </div>
      ) : (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-12 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#F97316]/20 bg-[#F97316]/10 text-[#F97316]">
            <svg
              aria-hidden="true"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3.75 20.25h16.5M5.25 20.25V7.5L12 3.75l6.75 3.75v12.75M9 10.5h.01M12 10.5h.01M15 10.5h.01M9 14.25h.01M12 14.25h.01M15 14.25h.01M10.5 20.25v-3.75h3v3.75"
              />
            </svg>
          </div>
          <h4 className="mt-5 text-lg font-semibold text-[#F4EEE6]">
            No clients yet
          </h4>
          <p className="mt-2 max-w-md text-sm leading-6 text-[#9D9389]">
            Your client directory is ready. Add a client to keep their company
            and contact details organized.
          </p>
          <button
            className={`${primaryButtonClass} mt-5`}
            onClick={() => setDialog({ type: 'add' })}
            type="button"
          >
            Add your first client
          </button>
        </div>
      )}

      {dialog?.type === 'add' && (
        <ClientFormDialog
          onClose={() => setDialog(null)}
          onSave={onSaveClient}
        />
      )}
      {dialog?.type === 'edit' && (
        <ClientFormDialog
          client={dialog.client}
          onClose={() => setDialog(null)}
          onSave={onSaveClient}
        />
      )}
      {dialog?.type === 'delete' && (
        <DeleteClientDialog
          client={dialog.client}
          onCancel={() => setDialog(null)}
          onConfirm={confirmDelete}
        />
      )}
    </section>
  )
}
