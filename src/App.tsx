import { useState } from 'react'
import './App.css'
import { ClientsModule, type ClientRecord } from './components/ClientsModule'
import {
  ProjectsModule,
  type ProjectRecord,
} from './components/ProjectsModule'
import { TeamModule, type TeamMemberRecord } from './components/TeamModule'

const navigation = [
  'dashboard',
  'clients',
  'projects',
  'team',
  'tasks',
  'deliverables',
  'aiInsights',
  'reports',
] as const

type PageId = (typeof navigation)[number]
type ModuleId = Exclude<PageId, 'dashboard'>

const pageDetails: Record<
  PageId,
  {
    label: string
    icon: string
    description: string
    emptyTitle: string
    emptyDescription: string
  }
> = {
  dashboard: {
    label: 'Dashboard',
    icon: '◫',
    description: 'Your operations, projects, and team activity in one place.',
    emptyTitle: 'Your workspace is ready',
    emptyDescription:
      'There are no workspace records yet. Add information as you set up your clients, projects, tasks, and deliverables.',
  },
  clients: {
    label: 'Clients',
    icon: '♧',
    description:
      'Keep client relationships and account details organized in one place.',
    emptyTitle: 'No clients yet',
    emptyDescription:
      'Client accounts will appear here when they are added to your workspace.',
  },
  projects: {
    label: 'Projects',
    icon: '▣',
    description:
      'Organize project scope, ownership, timelines, and delivery status.',
    emptyTitle: 'No projects yet',
    emptyDescription:
      'Projects will appear here when they are created for your workspace.',
  },
  team: {
    label: 'Team',
    icon: '♙',
    description:
      'A shared space for team roles, ownership, and collaboration.',
    emptyTitle: 'No team members yet',
    emptyDescription:
      'Team profiles will appear here when members are added to the workspace.',
  },
  tasks: {
    label: 'Tasks',
    icon: '☷',
    description:
      'Keep assignments, priorities, and next steps visible and organized.',
    emptyTitle: 'No tasks yet',
    emptyDescription:
      'Tasks will appear here when work is added or assigned to a project.',
  },
  deliverables: {
    label: 'Deliverables',
    icon: '▤',
    description:
      'Keep track of work products, review steps, and delivery requirements.',
    emptyTitle: 'No deliverables yet',
    emptyDescription:
      'Deliverables will appear here when they are added to a project.',
  },
  aiInsights: {
    label: 'AI Insights',
    icon: '✧',
    description:
      'A future home for AI-assisted operational observations and guidance.',
    emptyTitle: 'No insights available',
    emptyDescription:
      'Insights will appear here when this module is connected to workspace activity.',
  },
  reports: {
    label: 'Reports',
    icon: '▥',
    description:
      'A future home for operational summaries and reporting views.',
    emptyTitle: 'No reports available',
    emptyDescription:
      'Reports will appear here when reporting is configured for your workspace.',
  },
}

const moduleIds = navigation.filter(
  (pageId): pageId is ModuleId => pageId !== 'dashboard',
)

type EmptyStateProps = {
  title: string
  description: string
}

function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-12 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#F97316]/20 bg-[#F97316]/10 text-2xl text-[#F97316]">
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
            d="m5 12.5 4.25 4.25L19 7"
          />
        </svg>
      </div>
      <h2 className="mt-5 text-lg font-semibold text-[#F4EEE6]">{title}</h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-[#9D9389]">
        {description}
      </p>
    </div>
  )
}

function App() {
  const [activePage, setActivePage] = useState<PageId>('dashboard')
  const [clients, setClients] = useState<ClientRecord[]>([])
  const [projects, setProjects] = useState<ProjectRecord[]>([])
  const [teamMembers, setTeamMembers] = useState<TeamMemberRecord[]>([])
  const currentPage = pageDetails[activePage]

  const saveClient = (client: ClientRecord) => {
    setClients((current) =>
      current.some((existing) => existing.id === client.id)
        ? current.map((existing) =>
            existing.id === client.id ? client : existing,
          )
        : [...current, client],
    )
  }

  const deleteClient = (clientId: string) => {
    setClients((current) =>
      current.filter((client) => client.id !== clientId),
    )
  }

  const saveProject = (project: ProjectRecord) => {
    setProjects((current) =>
      current.some((existing) => existing.id === project.id)
        ? current.map((existing) =>
            existing.id === project.id ? project : existing,
          )
        : [...current, project],
    )
  }

  const deleteProject = (projectId: string) => {
    setProjects((current) =>
      current.filter((project) => project.id !== projectId),
    )
  }

  const saveTeamMember = (member: TeamMemberRecord) => {
    setTeamMembers((current) =>
      current.some((existing) => existing.id === member.id)
        ? current.map((existing) =>
            existing.id === member.id ? member : existing,
          )
        : [...current, member],
    )
  }

  const deleteTeamMember = (memberId: string) => {
    setTeamMembers((current) =>
      current.filter((member) => member.id !== memberId),
    )
  }

  return (
    <div className="app-layout min-h-screen bg-[#171513] text-[#F4EEE6]">
      <aside className="app-sidebar w-full border-b border-white/10 bg-[#211C18]">
        <div className="sidebar-brand flex items-center gap-3 border-b border-white/10 px-6 py-5 md:py-6">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F97316] text-xl font-black text-white">
            A
          </div>
          <div>
            <p className="text-sm font-bold tracking-widest">ACE ABOGA</p>
            <p className="mt-1 text-[10px] tracking-wider text-[#D99A55]">
              THE 12 HOUR SHIFT
            </p>
          </div>
        </div>

        <div className="sidebar-navigation px-4 py-5 md:px-5 md:py-6">
          <p className="mb-3 px-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#8D8277]">
            Workspace
          </p>
          <nav
            aria-label="Workspace navigation"
            className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 md:grid-cols-1 md:gap-2"
          >
            {navigation.map((pageId) => {
              const page = pageDetails[pageId]
              const isActive = activePage === pageId

              return (
                <button
                  key={pageId}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => setActivePage(pageId)}
                  className={`flex min-w-0 items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F97316] md:gap-3 md:px-4 md:py-3 ${
                    isActive
                      ? 'bg-[#F97316] font-semibold text-white'
                      : 'text-[#B9AFA4] hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span aria-hidden="true" className="w-5 shrink-0 text-center text-lg">
                    {page.icon}
                  </span>
                  <span className="truncate">{page.label}</span>
                </button>
              )
            })}
          </nav>
        </div>

        <div className="sidebar-callout hidden px-5 pt-4 md:block">
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
            <p className="text-xs font-semibold text-[#F97316]">
              OPERATIONS CONTROL
            </p>
            <p className="mt-2 text-xs leading-5 text-[#9D9389]">
              One workspace. Clear accountability. Better execution.
            </p>
          </div>
        </div>

        <div className="sidebar-footer mt-auto hidden border-t border-white/10 px-6 py-5 md:block">
          <p className="text-xs text-[#8D8277]">Powered by</p>
          <p className="mt-1 text-sm font-semibold">The 12 Hour Shift</p>
        </div>
      </aside>

      <main className="app-main">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-6 sm:py-5 lg:px-10">
          <div>
            <p className="text-xs text-[#8D8277]">ACE ABOGA / OPERATIONS</p>
            <h1 className="mt-1 text-lg font-semibold">{currentPage.label}</h1>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-[#9D9389] sm:block">
              Workspace Administrator
            </span>
            <div
              aria-label="Ace Aboga"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F97316]/40 bg-[#F97316]/10 font-bold text-[#F97316]"
            >
              AA
            </div>
          </div>
        </header>

        <div className="space-y-8 px-5 py-7 sm:px-6 sm:py-8 lg:px-10">
          <section className="flex flex-wrap items-end justify-between gap-5">
            <div className="max-w-3xl">
              <p className="text-sm font-medium text-[#F97316]">
                {activePage === 'dashboard'
                  ? 'PROJECT OPERATIONS OVERVIEW'
                  : `WORKSPACE / ${currentPage.label.toUpperCase()}`}
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                {activePage === 'dashboard'
                  ? 'Welcome to your Command Center.'
                  : currentPage.label}
              </h2>
              <p className="mt-3 text-sm leading-6 text-[#9D9389]">
                {currentPage.description}
              </p>
            </div>

            {activePage !== 'dashboard' && (
              <button
                type="button"
                onClick={() => setActivePage('dashboard')}
                className="rounded-lg border border-white/10 px-4 py-2.5 text-sm font-semibold text-[#D9CFC4] transition hover:border-[#F97316]/40 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F97316]"
              >
                Back to Dashboard
              </button>
            )}
          </section>

          {activePage === 'dashboard' ? (
            <>
              <section>
                <div className="mb-4">
                  <h3 className="font-semibold">Workspace modules</h3>
                  <p className="mt-1 text-sm text-[#8D8277]">
                    Choose a module to explore its workspace.
                  </p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {moduleIds.map((pageId) => {
                    const page = pageDetails[pageId]

                    return (
                      <button
                        key={pageId}
                        type="button"
                        onClick={() => setActivePage(pageId)}
                        className="group flex min-h-36 items-start gap-4 rounded-xl border border-white/10 bg-[#211C18] p-5 text-left transition hover:border-[#F97316]/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F97316]"
                      >
                        <span
                          aria-hidden="true"
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F97316]/10 text-xl text-[#F97316]"
                        >
                          {page.icon}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center justify-between gap-2 font-semibold text-[#F4EEE6]">
                            {page.label}
                            <span
                              aria-hidden="true"
                              className="text-[#8D8277] transition group-hover:translate-x-1 group-hover:text-[#F97316]"
                            >
                              →
                            </span>
                          </span>
                          <span className="mt-2 block text-sm leading-5 text-[#9D9389]">
                            {page.description}
                          </span>
                        </span>
                      </button>
                    )
                  })}
                </div>
              </section>
              <EmptyState
                title={currentPage.emptyTitle}
                description={currentPage.emptyDescription}
              />
            </>
          ) : activePage === 'clients' ? (
            <ClientsModule
              clients={clients}
              onDeleteClient={deleteClient}
              onSaveClient={saveClient}
            />
          ) : activePage === 'projects' ? (
            <ProjectsModule
              clients={clients}
              onDeleteProject={deleteProject}
              onNavigateToClients={() => setActivePage('clients')}
              onSaveProject={saveProject}
              projects={projects}
            />
          ) : activePage === 'team' ? (
            <TeamModule
              members={teamMembers}
              onDeleteMember={deleteTeamMember}
              onSaveMember={saveTeamMember}
            />
          ) : (
            <EmptyState
              title={currentPage.emptyTitle}
              description={currentPage.emptyDescription}
            />
          )}

          <footer className="border-t border-white/10 py-6 text-center text-xs text-[#71675E]">
            THE 12 HOUR SHIFT · AI PROJECT OPERATIONS COMMAND CENTER
          </footer>
        </div>
      </main>
    </div>
  )
}

export default App
