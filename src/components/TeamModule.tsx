import { useEffect, useRef, useState } from 'react'
import type { FormEvent, PropsWithChildren } from 'react'

type MemberStatus = 'Active' | 'Inactive'

export type TeamMemberRecord = {
  id: string
  fullName: string
  email: string
  role: string
  department: string
  status: MemberStatus
}

type TeamMemberFormValues = Omit<TeamMemberRecord, 'id'>

type TeamDialogState =
  | { type: 'add' }
  | { type: 'edit'; member: TeamMemberRecord }
  | { type: 'delete'; member: TeamMemberRecord }
  | null

type TeamModuleProps = {
  members: TeamMemberRecord[]
  onSaveMember: (member: TeamMemberRecord) => void
  onDeleteMember: (memberId: string) => void
}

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

type MemberFormDialogProps = {
  member?: TeamMemberRecord
  onClose: () => void
  onSave: (member: TeamMemberRecord) => void
}

function MemberFormDialog({
  member,
  onClose,
  onSave,
}: MemberFormDialogProps) {
  const [values, setValues] = useState<TeamMemberFormValues>(() => ({
    fullName: member?.fullName ?? '',
    email: member?.email ?? '',
    role: member?.role ?? '',
    department: member?.department ?? '',
    status: member?.status ?? 'Active',
  }))
  const [error, setError] = useState('')

  const updateValue = <K extends keyof TeamMemberFormValues>(
    key: K,
    value: TeamMemberFormValues[K],
  ) => {
    setValues((current) => ({ ...current, [key]: value }))
    setError('')
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const fullName = values.fullName.trim()
    const email = values.email.trim()
    const role = values.role.trim()
    const department = values.department.trim()

    if (!fullName || !email || !role || !department) {
      setError('Complete all required team member details.')
      return
    }

    onSave({
      id: member?.id ?? crypto.randomUUID(),
      fullName,
      email,
      role,
      department,
      status: values.status,
    })
    onClose()
  }

  const isEditing = member !== undefined

  return (
    <ModalDialog titleId="team-member-form-title" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-5">
          <div>
            <h2
              className="text-xl font-semibold"
              id="team-member-form-title"
            >
              {isEditing ? 'Edit team member' : 'Add team member'}
            </h2>
            <p className="mt-1 text-sm text-[#9D9389]">
              Enter the member’s contact and role details.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close team member form"
            className="rounded-md px-2 py-1 text-xl leading-none text-[#9D9389] hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-[#F97316]"
          >
            ×
          </button>
        </div>

        <div className="space-y-4 px-6 py-5">
          <div>
            <label
              className="text-sm font-medium text-[#D9CFC4]"
              htmlFor="team-member-name"
            >
              Full name
            </label>
            <input
              autoFocus
              autoComplete="name"
              className={inputClass}
              id="team-member-name"
              name="fullName"
              onChange={(event) => updateValue('fullName', event.target.value)}
              placeholder="Enter full name"
              required
              value={values.fullName}
            />
          </div>

          <div>
            <label
              className="text-sm font-medium text-[#D9CFC4]"
              htmlFor="team-member-email"
            >
              Email
            </label>
            <input
              autoComplete="email"
              className={inputClass}
              id="team-member-email"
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
              className="text-sm font-medium text-[#D9CFC4]"
              htmlFor="team-member-role"
            >
              Role / title
            </label>
            <input
              autoComplete="organization-title"
              className={inputClass}
              id="team-member-role"
              name="role"
              onChange={(event) => updateValue('role', event.target.value)}
              placeholder="Enter role or title"
              required
              value={values.role}
            />
          </div>

          <div>
            <label
              className="text-sm font-medium text-[#D9CFC4]"
              htmlFor="team-member-department"
            >
              Department / specialization
            </label>
            <input
              autoComplete="organization"
              className={inputClass}
              id="team-member-department"
              name="department"
              onChange={(event) =>
                updateValue('department', event.target.value)
              }
              placeholder="Enter department or specialization"
              required
              value={values.department}
            />
          </div>

          <div>
            <label
              className="text-sm font-medium text-[#D9CFC4]"
              htmlFor="team-member-status"
            >
              Status
            </label>
            <select
              className={inputClass}
              id="team-member-status"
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
              id="team-member-form-error"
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
            {isEditing ? 'Save changes' : 'Add team member'}
          </button>
        </div>
      </form>
    </ModalDialog>
  )
}

type DeleteMemberDialogProps = {
  member: TeamMemberRecord
  onCancel: () => void
  onConfirm: () => void
}

function DeleteMemberDialog({
  member,
  onCancel,
  onConfirm,
}: DeleteMemberDialogProps) {
  return (
    <ModalDialog
      descriptionId="delete-team-member-description"
      onClose={onCancel}
      role="alertdialog"
      titleId="delete-team-member-title"
    >
      <div className="p-6">
        <h2 id="delete-team-member-title" className="text-xl font-semibold">
          Delete team member?
        </h2>
        <p
          className="mt-2 text-sm leading-6 text-[#9D9389]"
          id="delete-team-member-description"
        >
          This will remove{' '}
          <span className="font-semibold text-[#F4EEE6]">
            {member.fullName}
          </span>{' '}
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
            Delete team member
          </button>
        </div>
      </div>
    </ModalDialog>
  )
}

function MemberStatusBadge({ status }: { status: MemberStatus }) {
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

type MemberActionsProps = {
  member: TeamMemberRecord
  onEdit: (member: TeamMemberRecord) => void
  onDelete: (member: TeamMemberRecord) => void
}

function MemberActions({ member, onEdit, onDelete }: MemberActionsProps) {
  return (
    <div className="flex gap-2">
      <button
        aria-label={`Edit ${member.fullName}`}
        className="rounded-md px-2.5 py-1.5 text-xs font-semibold text-[#D9CFC4] hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-[#F97316]"
        onClick={() => onEdit(member)}
        type="button"
      >
        Edit
      </button>
      <button
        aria-label={`Delete ${member.fullName}`}
        className="rounded-md px-2.5 py-1.5 text-xs font-semibold text-red-300 hover:bg-red-500/10 focus-visible:outline-2 focus-visible:outline-red-300"
        onClick={() => onDelete(member)}
        type="button"
      >
        Delete
      </button>
    </div>
  )
}

type MemberDirectoryProps = {
  members: TeamMemberRecord[]
  onEdit: (member: TeamMemberRecord) => void
  onDelete: (member: TeamMemberRecord) => void
}

function MemberDirectory({
  members,
  onEdit,
  onDelete,
}: MemberDirectoryProps) {
  return (
    <>
      <div className="space-y-3 md:hidden">
        {members.map((member) => (
          <article
            className="rounded-xl border border-white/10 bg-[#211C18] p-4"
            key={member.id}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h4 className="break-words font-semibold text-[#F4EEE6]">
                  {member.fullName}
                </h4>
                <a
                  className="mt-1 block break-all text-sm text-[#B9AFA4] underline decoration-white/20 underline-offset-4"
                  href={`mailto:${member.email}`}
                >
                  {member.email}
                </a>
              </div>
              <MemberStatusBadge status={member.status} />
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3 text-sm">
              <div>
                <dt className="text-xs text-[#8D8277]">Role / title</dt>
                <dd className="mt-1 break-words text-[#D9CFC4]">
                  {member.role}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#8D8277]">
                  Department / specialization
                </dt>
                <dd className="mt-1 break-words text-[#D9CFC4]">
                  {member.department}
                </dd>
              </div>
            </dl>
            <div className="mt-4 flex justify-end border-t border-white/5 pt-3">
              <MemberActions
                member={member}
                onDelete={onDelete}
                onEdit={onEdit}
              />
            </div>
          </article>
        ))}
      </div>

      <div className="hidden overflow-hidden rounded-xl border border-white/10 bg-[#211C18] md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <caption className="sr-only">Team member directory</caption>
            <thead className="bg-white/[0.03] text-xs uppercase tracking-wider text-[#8D8277]">
              <tr>
                <th className="px-5 py-4 font-medium" scope="col">
                  Full Name
                </th>
                <th className="px-5 py-4 font-medium" scope="col">
                  Email
                </th>
                <th className="px-5 py-4 font-medium" scope="col">
                  Role / Title
                </th>
                <th className="px-5 py-4 font-medium" scope="col">
                  Department / Specialization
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
              {members.map((member) => (
                <tr className="border-t border-white/5" key={member.id}>
                  <th
                    className="px-5 py-4 text-left font-semibold text-[#F4EEE6]"
                    scope="row"
                  >
                    {member.fullName}
                  </th>
                  <td className="px-5 py-4">
                    <a
                      className="text-[#D9CFC4] underline decoration-white/20 underline-offset-4 hover:text-[#F97316]"
                      href={`mailto:${member.email}`}
                    >
                      {member.email}
                    </a>
                  </td>
                  <td className="px-5 py-4 text-[#B9AFA4]">{member.role}</td>
                  <td className="px-5 py-4 text-[#B9AFA4]">
                    {member.department}
                  </td>
                  <td className="px-5 py-4">
                    <MemberStatusBadge status={member.status} />
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end">
                      <MemberActions
                        member={member}
                        onDelete={onDelete}
                        onEdit={onEdit}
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

export function TeamModule({
  members,
  onSaveMember,
  onDeleteMember,
}: TeamModuleProps) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<MemberStatus | ''>('')
  const [departmentFilter, setDepartmentFilter] = useState('')
  const [dialog, setDialog] = useState<TeamDialogState>(null)
  const normalizedSearch = search.trim().toLowerCase()
  const departments = Array.from(
    new Set(members.map((member) => member.department)),
  ).sort((first, second) => first.localeCompare(second))
  const filteredMembers = members.filter((member) => {
    const matchesSearch =
      member.fullName.toLowerCase().includes(normalizedSearch) ||
      member.email.toLowerCase().includes(normalizedSearch) ||
      member.role.toLowerCase().includes(normalizedSearch)

    return (
      matchesSearch &&
      (!statusFilter || member.status === statusFilter) &&
      (!departmentFilter || member.department === departmentFilter)
    )
  })

  const confirmDelete = () => {
    if (dialog?.type !== 'delete') return

    onDeleteMember(dialog.member.id)
    setDialog(null)
  }

  const clearFilters = () => {
    setSearch('')
    setStatusFilter('')
    setDepartmentFilter('')
  }

  return (
    <section aria-labelledby="team-directory-heading" className="space-y-5">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h3
              className="font-semibold text-[#F4EEE6]"
              id="team-directory-heading"
            >
              Team directory
            </h3>
            <p className="mt-1 text-sm text-[#8D8277]">
              Manage team contact details, roles, and status.
            </p>
          </div>
          <button
            className={`${primaryButtonClass} w-full shrink-0 sm:w-auto`}
            onClick={() => setDialog({ type: 'add' })}
            type="button"
          >
            <span aria-hidden="true" className="mr-2 text-lg leading-none">
              +
            </span>
            Add team member
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(12rem,1fr)_12rem_16rem]">
          <label className="min-w-0">
            <span className="sr-only">
              Search team members by name, email, or role
            </span>
            <input
              className="w-full rounded-lg border border-white/10 bg-[#211C18] px-3.5 py-2.5 text-sm text-[#F4EEE6] outline-none placeholder:text-[#71675E] focus:border-[#F97316]/60 focus:ring-2 focus:ring-[#F97316]/20"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, email, or role..."
              type="search"
              value={search}
            />
          </label>
          <label>
            <span className="sr-only">Filter team members by status</span>
            <select
              className="w-full rounded-lg border border-white/10 bg-[#211C18] px-3.5 py-2.5 text-sm text-[#D9CFC4] outline-none focus:border-[#F97316]/60 focus:ring-2 focus:ring-[#F97316]/20"
              onChange={(event) => {
                setStatusFilter(
                  event.target.value === 'Active' ||
                    event.target.value === 'Inactive'
                    ? event.target.value
                    : '',
                )
              }}
              value={statusFilter}
            >
              <option value="">All statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </label>
          <label>
            <span className="sr-only">
              Filter team members by department or specialization
            </span>
            <select
              className="w-full rounded-lg border border-white/10 bg-[#211C18] px-3.5 py-2.5 text-sm text-[#D9CFC4] outline-none focus:border-[#F97316]/60 focus:ring-2 focus:ring-[#F97316]/20"
              onChange={(event) => setDepartmentFilter(event.target.value)}
              value={departmentFilter}
            >
              <option value="">All departments / specializations</option>
              {departments.map((department) => (
                <option key={department} value={department}>
                  {department}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <p className="text-xs text-[#71675E]">
        Team records are temporary and will reset when this page is refreshed.
      </p>

      {filteredMembers.length > 0 ? (
        <MemberDirectory
          members={filteredMembers}
          onDelete={(member) => setDialog({ type: 'delete', member })}
          onEdit={(member) => setDialog({ type: 'edit', member })}
        />
      ) : members.length > 0 ? (
        <div
          className="rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-12 text-center"
          role="status"
        >
          <h4 className="font-semibold text-[#F4EEE6]">
            No team members match these filters
          </h4>
          <p className="mt-2 text-sm text-[#9D9389]">
            Adjust your search or filters to see team members.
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
                d="M16 20.25v-1.5a4.5 4.5 0 0 0-4.5-4.5h-3a4.5 4.5 0 0 0-4.5 4.5v1.5m18 0v-1.5a4.5 4.5 0 0 0-3.75-4.44M15.5 3.9a4.5 4.5 0 0 1 0 8.7M13 6.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0Z"
              />
            </svg>
          </div>
          <h4 className="mt-5 text-lg font-semibold text-[#F4EEE6]">
            No team members yet
          </h4>
          <p className="mt-2 max-w-md text-sm leading-6 text-[#9D9389]">
            Your team directory is ready. Add a member to organize their role,
            department, and contact details.
          </p>
          <button
            className={`${primaryButtonClass} mt-5`}
            onClick={() => setDialog({ type: 'add' })}
            type="button"
          >
            Add your first team member
          </button>
        </div>
      )}

      {dialog?.type === 'add' && (
        <MemberFormDialog
          onClose={() => setDialog(null)}
          onSave={onSaveMember}
        />
      )}
      {dialog?.type === 'edit' && (
        <MemberFormDialog
          member={dialog.member}
          onClose={() => setDialog(null)}
          onSave={onSaveMember}
        />
      )}
      {dialog?.type === 'delete' && (
        <DeleteMemberDialog
          member={dialog.member}
          onCancel={() => setDialog(null)}
          onConfirm={confirmDelete}
        />
      )}
    </section>
  )
}
