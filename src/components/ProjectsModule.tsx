import { useEffect, useRef, useState } from 'react'
import type { FormEvent, PropsWithChildren } from 'react'
import type { ClientRecord } from './ClientsModule'

const projectStatuses = [
  'Planning',
  'In Progress',
  'On Hold',
  'Completed',
  'Cancelled',
] as const

const projectPriorities = ['Low', 'Medium', 'High', 'Urgent'] as const

type ProjectStatus = (typeof projectStatuses)[number]
type ProjectPriority = (typeof projectPriorities)[number]

export type ProjectRecord = {
  id: string
  name: string
  clientId: string
  owner: string
  startDate: string
  dueDate: string
  priority: ProjectPriority
  status: ProjectStatus
}

type ProjectFormValues = Omit<ProjectRecord, 'id'>

type ProjectDialogState =
  | { type: 'add' }
  | { type: 'edit'; project: ProjectRecord }
  | { type: 'delete'; project: ProjectRecord }
  | null

type ProjectsModuleProps = {
  clients: ClientRecord[]
  projects: ProjectRecord[]
  onSaveProject: (project: ProjectRecord) => void
  onDeleteProject: (projectId: string) => void
  onNavigateToClients: () => void
}

const primaryButtonClass =
  'inline-flex items-center justify-center rounded-lg bg-[#F97316] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F97316] disabled:cursor-not-allowed disabled:opacity-50'

const secondaryButtonClass =
  'inline-flex items-center justify-center rounded-lg border border-white/10 px-4 py-2.5 text-sm font-semibold text-[#D9CFC4] transition hover:border-white/20 hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F97316]'

const inputClass =
  'mt-1.5 w-full rounded-lg border border-white/10 bg-[#171513] px-3.5 py-2.5 text-sm text-[#F4EEE6] outline-none focus:border-[#F97316]/60 focus:ring-2 focus:ring-[#F97316]/20'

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

type ProjectFormDialogProps = {
  clients: ClientRecord[]
  project?: ProjectRecord
  onClose: () => void
  onSave: (project: ProjectRecord) => void
}

function ProjectFormDialog({
  clients,
  project,
  onClose,
  onSave,
}: ProjectFormDialogProps) {
  const [values, setValues] = useState<ProjectFormValues>(() => ({
    name: project?.name ?? '',
    clientId:
      project && clients.some((client) => client.id === project.clientId)
        ? project.clientId
        : '',
    owner: project?.owner ?? '',
    startDate: project?.startDate ?? '',
    dueDate: project?.dueDate ?? '',
    priority: project?.priority ?? 'Medium',
    status: project?.status ?? 'Planning',
  }))
  const [error, setError] = useState('')

  const updateValue = <K extends keyof ProjectFormValues>(
    key: K,
    value: ProjectFormValues[K],
  ) => {
    setValues((current) => ({ ...current, [key]: value }))
    setError('')
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const name = values.name.trim()
    const owner = values.owner.trim()

    if (!name || !values.clientId || !owner || !values.startDate || !values.dueDate) {
      setError('Complete all required project details.')
      return
    }

    if (values.dueDate < values.startDate) {
      setError('The due date cannot be earlier than the start date.')
      return
    }

    onSave({
      id: project?.id ?? crypto.randomUUID(),
      ...values,
      name,
      owner,
    })
    onClose()
  }

  const isEditing = project !== undefined

  return (
    <ModalDialog titleId="project-form-title" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-5">
          <div>
            <h2 id="project-form-title" className="text-xl font-semibold">
              {isEditing ? 'Edit project' : 'Add project'}
            </h2>
            <p className="mt-1 text-sm text-[#9D9389]">
              Set the client, owner, timeline, priority, and status.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project form"
            className="rounded-md px-2 py-1 text-xl leading-none text-[#9D9389] hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-[#F97316]"
          >
            ×
          </button>
        </div>

        <div className="grid gap-4 px-6 py-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="project-name"
              className="text-sm font-medium text-[#D9CFC4]"
            >
              Project name
            </label>
            <input
              autoFocus
              autoComplete="off"
              className={inputClass}
              id="project-name"
              name="name"
              onChange={(event) => updateValue('name', event.target.value)}
              placeholder="Enter project name"
              required
              value={values.name}
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="project-client"
              className="text-sm font-medium text-[#D9CFC4]"
            >
              Client
            </label>
            <select
              className={inputClass}
              id="project-client"
              name="clientId"
              onChange={(event) => updateValue('clientId', event.target.value)}
              required
              value={values.clientId}
            >
              <option value="">Select a client</option>
              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.name} · {client.company}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="project-owner"
              className="text-sm font-medium text-[#D9CFC4]"
            >
              Project owner
            </label>
            <input
              autoComplete="name"
              className={inputClass}
              id="project-owner"
              name="owner"
              onChange={(event) => updateValue('owner', event.target.value)}
              placeholder="Enter project owner"
              required
              value={values.owner}
            />
          </div>

          <div>
            <label
              htmlFor="project-start-date"
              className="text-sm font-medium text-[#D9CFC4]"
            >
              Start date
            </label>
            <input
              className={inputClass}
              id="project-start-date"
              name="startDate"
              onChange={(event) => updateValue('startDate', event.target.value)}
              required
              type="date"
              value={values.startDate}
            />
          </div>

          <div>
            <label
              htmlFor="project-due-date"
              className="text-sm font-medium text-[#D9CFC4]"
            >
              Due date
            </label>
            <input
              className={inputClass}
              id="project-due-date"
              min={values.startDate || undefined}
              name="dueDate"
              onChange={(event) => updateValue('dueDate', event.target.value)}
              required
              type="date"
              value={values.dueDate}
            />
          </div>

          <div>
            <label
              htmlFor="project-priority"
              className="text-sm font-medium text-[#D9CFC4]"
            >
              Priority
            </label>
            <select
              className={inputClass}
              id="project-priority"
              name="priority"
              onChange={(event) => {
                const priority = projectPriorities.find(
                  (option) => option === event.target.value,
                )
                if (priority) updateValue('priority', priority)
              }}
              value={values.priority}
            >
              {projectPriorities.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="project-status"
              className="text-sm font-medium text-[#D9CFC4]"
            >
              Status
            </label>
            <select
              className={inputClass}
              id="project-status"
              name="status"
              onChange={(event) => {
                const status = projectStatuses.find(
                  (option) => option === event.target.value,
                )
                if (status) updateValue('status', status)
              }}
              value={values.status}
            >
              {projectStatuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <p
              className="text-sm text-red-300 sm:col-span-2"
              id="project-form-error"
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
            {isEditing ? 'Save changes' : 'Add project'}
          </button>
        </div>
      </form>
    </ModalDialog>
  )
}

type DeleteProjectDialogProps = {
  project: ProjectRecord
  onCancel: () => void
  onConfirm: () => void
}

function DeleteProjectDialog({
  project,
  onCancel,
  onConfirm,
}: DeleteProjectDialogProps) {
  return (
    <ModalDialog
      descriptionId="delete-project-description"
      onClose={onCancel}
      role="alertdialog"
      titleId="delete-project-title"
    >
      <div className="p-6">
        <h2 id="delete-project-title" className="text-xl font-semibold">
          Delete project?
        </h2>
        <p
          className="mt-2 text-sm leading-6 text-[#9D9389]"
          id="delete-project-description"
        >
          This will remove{' '}
          <span className="font-semibold text-[#F4EEE6]">{project.name}</span>{' '}
          from this session. This action cannot be undone.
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
            Delete project
          </button>
        </div>
      </div>
    </ModalDialog>
  )
}

function formatDate(value: string) {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  const styles: Record<ProjectStatus, string> = {
    Planning: 'border-[#F97316]/20 bg-[#F97316]/10 text-[#F97316]',
    'In Progress': 'border-sky-500/20 bg-sky-500/10 text-sky-300',
    'On Hold': 'border-amber-500/20 bg-amber-500/10 text-amber-300',
    Completed: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-300',
    Cancelled: 'border-white/10 bg-white/5 text-[#B9AFA4]',
  }

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${styles[status]}`}
    >
      {status}
    </span>
  )
}

function ProjectPriorityBadge({ priority }: { priority: ProjectPriority }) {
  const styles: Record<ProjectPriority, string> = {
    Low: 'border-white/10 bg-white/5 text-[#B9AFA4]',
    Medium: 'border-[#F97316]/20 bg-[#F97316]/10 text-[#F97316]',
    High: 'border-amber-500/20 bg-amber-500/10 text-amber-300',
    Urgent: 'border-red-500/20 bg-red-500/10 text-red-300',
  }

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${styles[priority]}`}
    >
      {priority}
    </span>
  )
}

type ProjectActionsProps = {
  project: ProjectRecord
  onEdit: (project: ProjectRecord) => void
  onDelete: (project: ProjectRecord) => void
}

function ProjectActions({
  project,
  onEdit,
  onDelete,
}: ProjectActionsProps) {
  return (
    <div className="flex gap-2">
      <button
        aria-label={`Edit ${project.name}`}
        className="rounded-md px-2.5 py-1.5 text-xs font-semibold text-[#D9CFC4] hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-[#F97316]"
        onClick={() => onEdit(project)}
        type="button"
      >
        Edit
      </button>
      <button
        aria-label={`Delete ${project.name}`}
        className="rounded-md px-2.5 py-1.5 text-xs font-semibold text-red-300 hover:bg-red-500/10 focus-visible:outline-2 focus-visible:outline-red-300"
        onClick={() => onDelete(project)}
        type="button"
      >
        Delete
      </button>
    </div>
  )
}

type ProjectDirectoryProps = {
  projects: ProjectRecord[]
  clientNames: Map<string, string>
  onEdit: (project: ProjectRecord) => void
  onDelete: (project: ProjectRecord) => void
}

function ProjectDirectory({
  projects,
  clientNames,
  onEdit,
  onDelete,
}: ProjectDirectoryProps) {
  return (
    <>
      <div className="space-y-3 md:hidden">
        {projects.map((project) => (
          <article
            className="rounded-xl border border-white/10 bg-[#211C18] p-4"
            key={project.id}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h4 className="break-words font-semibold text-[#F4EEE6]">
                  {project.name}
                </h4>
                <p className="mt-1 break-words text-sm text-[#9D9389]">
                  {clientNames.get(project.clientId) ?? 'Client unavailable'}
                </p>
              </div>
              <ProjectPriorityBadge priority={project.priority} />
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3 text-sm">
              <div>
                <dt className="text-xs text-[#8D8277]">Owner</dt>
                <dd className="mt-1 break-words text-[#D9CFC4]">
                  {project.owner}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#8D8277]">Status</dt>
                <dd className="mt-1">
                  <ProjectStatusBadge status={project.status} />
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#8D8277]">Start date</dt>
                <dd className="mt-1 text-[#D9CFC4]">
                  {formatDate(project.startDate)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#8D8277]">Due date</dt>
                <dd className="mt-1 text-[#D9CFC4]">
                  {formatDate(project.dueDate)}
                </dd>
              </div>
            </dl>
            <div className="mt-4 flex justify-end border-t border-white/5 pt-3">
              <ProjectActions
                onDelete={onDelete}
                onEdit={onEdit}
                project={project}
              />
            </div>
          </article>
        ))}
      </div>

      <div className="hidden overflow-hidden rounded-xl border border-white/10 bg-[#211C18] md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1080px] text-left text-sm">
            <caption className="sr-only">Project directory</caption>
            <thead className="bg-white/[0.03] text-xs uppercase tracking-wider text-[#8D8277]">
              <tr>
                <th className="px-5 py-4 font-medium" scope="col">
                  Project Name
                </th>
                <th className="px-5 py-4 font-medium" scope="col">
                  Client
                </th>
                <th className="px-5 py-4 font-medium" scope="col">
                  Owner
                </th>
                <th className="px-5 py-4 font-medium" scope="col">
                  Start Date
                </th>
                <th className="px-5 py-4 font-medium" scope="col">
                  Due Date
                </th>
                <th className="px-5 py-4 font-medium" scope="col">
                  Priority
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
              {projects.map((project) => (
                <tr className="border-t border-white/5" key={project.id}>
                  <th
                    className="px-5 py-4 text-left font-semibold text-[#F4EEE6]"
                    scope="row"
                  >
                    {project.name}
                  </th>
                  <td className="px-5 py-4 text-[#B9AFA4]">
                    {clientNames.get(project.clientId) ?? 'Client unavailable'}
                  </td>
                  <td className="px-5 py-4 text-[#B9AFA4]">{project.owner}</td>
                  <td className="whitespace-nowrap px-5 py-4 text-[#B9AFA4]">
                    {formatDate(project.startDate)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-[#B9AFA4]">
                    {formatDate(project.dueDate)}
                  </td>
                  <td className="px-5 py-4">
                    <ProjectPriorityBadge priority={project.priority} />
                  </td>
                  <td className="px-5 py-4">
                    <ProjectStatusBadge status={project.status} />
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end">
                      <ProjectActions
                        onDelete={onDelete}
                        onEdit={onEdit}
                        project={project}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}

export function ProjectsModule({
  clients,
  projects,
  onSaveProject,
  onDeleteProject,
  onNavigateToClients,
}: ProjectsModuleProps) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | ''>('')
  const [priorityFilter, setPriorityFilter] = useState<ProjectPriority | ''>('')
  const [dialog, setDialog] = useState<ProjectDialogState>(null)
  const normalizedSearch = search.trim().toLowerCase()
  const clientNames = new Map(
    clients.map((client) => [client.id, client.name]),
  )
  const filteredProjects = projects.filter((project) => {
    const clientName = clientNames.get(project.clientId) ?? ''
    const matchesSearch =
      project.name.toLowerCase().includes(normalizedSearch) ||
      clientName.toLowerCase().includes(normalizedSearch)

    return (
      matchesSearch &&
      (!statusFilter || project.status === statusFilter) &&
      (!priorityFilter || project.priority === priorityFilter)
    )
  })

  const confirmDelete = () => {
    if (dialog?.type !== 'delete') return

    onDeleteProject(dialog.project.id)
    setDialog(null)
  }

  const clearFilters = () => {
    setSearch('')
    setStatusFilter('')
    setPriorityFilter('')
  }

  return (
    <section aria-labelledby="project-directory-heading" className="space-y-5">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h3
              className="font-semibold text-[#F4EEE6]"
              id="project-directory-heading"
            >
              Project directory
            </h3>
            <p className="mt-1 text-sm text-[#8D8277]">
              Manage project ownership, client assignment, timeline, and status.
            </p>
          </div>
          <button
            className={`${primaryButtonClass} w-full shrink-0 sm:w-auto`}
            disabled={clients.length === 0}
            onClick={() => setDialog({ type: 'add' })}
            type="button"
          >
            <span aria-hidden="true" className="mr-2 text-lg leading-none">
              +
            </span>
            Add Project
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(12rem,1fr)_12rem_12rem]">
          <label className="min-w-0">
            <span className="sr-only">Search projects by name or client</span>
            <input
              className="w-full rounded-lg border border-white/10 bg-[#211C18] px-3.5 py-2.5 text-sm text-[#F4EEE6] outline-none placeholder:text-[#71675E] focus:border-[#F97316]/60 focus:ring-2 focus:ring-[#F97316]/20"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search projects or clients..."
              type="search"
              value={search}
            />
          </label>
          <label>
            <span className="sr-only">Filter projects by status</span>
            <select
              className="w-full rounded-lg border border-white/10 bg-[#211C18] px-3.5 py-2.5 text-sm text-[#D9CFC4] outline-none focus:border-[#F97316]/60 focus:ring-2 focus:ring-[#F97316]/20"
              onChange={(event) => {
                const status = projectStatuses.find(
                  (option) => option === event.target.value,
                )
                setStatusFilter(status ?? '')
              }}
              value={statusFilter}
            >
              <option value="">All statuses</option>
              {projectStatuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="sr-only">Filter projects by priority</span>
            <select
              className="w-full rounded-lg border border-white/10 bg-[#211C18] px-3.5 py-2.5 text-sm text-[#D9CFC4] outline-none focus:border-[#F97316]/60 focus:ring-2 focus:ring-[#F97316]/20"
              onChange={(event) => {
                const priority = projectPriorities.find(
                  (option) => option === event.target.value,
                )
                setPriorityFilter(priority ?? '')
              }}
              value={priorityFilter}
            >
              <option value="">All priorities</option>
              {projectPriorities.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <p className="text-xs text-[#71675E]">
        Project records are temporary and will reset when this page is refreshed.
      </p>

      {filteredProjects.length > 0 ? (
        <ProjectDirectory
          clientNames={clientNames}
          onDelete={(project) => setDialog({ type: 'delete', project })}
          onEdit={(project) => setDialog({ type: 'edit', project })}
          projects={filteredProjects}
        />
      ) : projects.length > 0 ? (
        <div
          className="rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-12 text-center"
          role="status"
        >
          <h4 className="font-semibold text-[#F4EEE6]">
            No projects match these filters
          </h4>
          <p className="mt-2 text-sm text-[#9D9389]">
            Adjust your search, status, or priority filters to see projects.
          </p>
          <button
            className={`${secondaryButtonClass} mt-5`}
            onClick={clearFilters}
            type="button"
          >
            Clear filters
          </button>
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
                d="M3.75 20.25h16.5V6.75L12 3.75 3.75 6.75v13.5ZM8.25 10.5h.01M12 10.5h.01M15.75 10.5h.01M8.25 14.25h.01M12 14.25h.01M15.75 14.25h.01"
              />
            </svg>
          </div>
          <h4 className="mt-5 text-lg font-semibold text-[#F4EEE6]">
            No projects yet
          </h4>
          {clients.length === 0 ? (
            <>
              <p className="mt-2 max-w-md text-sm leading-6 text-[#9D9389]">
                Add a client first so each project can be assigned to an
                existing client account.
              </p>
              <button
                className={`${primaryButtonClass} mt-5`}
                onClick={onNavigateToClients}
                type="button"
              >
                Go to Clients
              </button>
            </>
          ) : (
            <p className="mt-2 max-w-md text-sm leading-6 text-[#9D9389]">
              Your project directory is ready. Add a project to organize its
              client, owner, timeline, and status.
            </p>
          )}
        </div>
      )}

      {dialog?.type === 'add' && (
        <ProjectFormDialog
          clients={clients}
          onClose={() => setDialog(null)}
          onSave={onSaveProject}
        />
      )}
      {dialog?.type === 'edit' && (
        <ProjectFormDialog
          clients={clients}
          onClose={() => setDialog(null)}
          onSave={onSaveProject}
          project={dialog.project}
        />
      )}
      {dialog?.type === 'delete' && (
        <DeleteProjectDialog
          onCancel={() => setDialog(null)}
          onConfirm={confirmDelete}
          project={dialog.project}
        />
      )}
    </section>
  )
}
