import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Progress } from '@/components/ui/progress'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
  FiPlus,
  FiLoader,
  FiCheckCircle,
  FiClock,
  FiFileText,
  FiBarChart2,
  FiUsers,
  FiPackage,
  FiCopy,
  FiDownload,
  FiMail,
  FiChevronDown,
  FiChevronUp,
  FiAlertCircle,
  FiZap,
  FiArrowRight,
  FiCalendar,
  FiTarget
} from 'react-icons/fi'
import { callAIAgent } from '@/utils/aiAgent'
import type { NormalizedAgentResponse } from '@/utils/aiAgent'

// Agent IDs
const ORCHESTRATOR_AGENT_ID = "6979f8dea5d355f8aa48b42c"

// TypeScript interfaces based on actual test responses
interface StageStatus {
  name: string
  status: 'pending' | 'in-progress' | 'completed' | 'error'
  color: string
}

interface PRDOutput {
  summary: string
  key_features: string[]
}

interface RoadmapOutput {
  summary: string
  top_priorities: string[]
}

interface StoriesOutput {
  summary: string
  total_stories: number
  total_points: number
}

interface PackageOutput {
  executive_summary: string
  notification_status: string
}

interface OrchestratorResult {
  workflow_status: string
  stages_completed: string[]
  prd_output: PRDOutput
  roadmap_output: RoadmapOutput
  stories_output: StoriesOutput
  package_output: PackageOutput
  next_actions: string[]
  full_deliverable_url: string
}

interface PRDFeature {
  name: string
  description: string
  user_value: string
}

interface PRDPersona {
  name: string
  demographics: string
  behaviors: string
  needs: string
}

interface PRDMetric {
  metric: string
  target: string
  measurement: string
}

interface PRDResult {
  problem_statement: string
  user_personas: PRDPersona[]
  features: PRDFeature[]
  technical_constraints: string[]
  success_metrics: PRDMetric[]
  executive_summary: string
}

interface PrioritizedFeature {
  feature_name: string
  rice_score: number
  reach: number
  impact: number
  confidence: number
  effort: number
  priority_rank: number
  phase: string
  rationale: string
}

interface Competitor {
  name: string
  strengths: string[]
  weaknesses: string[]
  market_position: string
}

interface PrioritizerResult {
  competitive_analysis: {
    competitors: Competitor[]
    market_gap: string
    differentiation_strategy: string
  }
  prioritized_features: PrioritizedFeature[]
  roadmap_phases: {
    mvp: string[]
    phase_1: string[]
    phase_2: string[]
  }
  strategic_recommendations: string[]
}

interface UserStory {
  story_id: string
  title: string
  user_story: string
  acceptance_criteria: string[]
  story_points: number
  priority: string
  sprint_recommendation: string
  dependencies: string[]
  labels: string[]
  epic: string
}

interface SprintInfo {
  stories: string[]
  total_points: number
  focus: string
}

interface TechnicalDebt {
  story_id: string
  title: string
  description: string
  impact: string
}

interface StoryMapperResult {
  user_stories: UserStory[]
  sprint_plan: {
    sprint_1: SprintInfo
    sprint_2: SprintInfo
    sprint_3: SprintInfo
  }
  technical_debt_stories: TechnicalDebt[]
  total_story_count: number
  total_estimated_points: number
}

interface ProductOpsResult {
  deliverable_package: {
    executive_summary: string
    prd_summary: string
    roadmap_summary: string
    stories_summary: string
    next_steps: string[]
  }
  stakeholder_notification: {
    subject: string
    body: string
    recipients_suggested: string[]
    send_status: string
  }
  distribution_checklist: Array<{
    item: string
    status: string
    owner: string
  }>
  document_links: {
    full_prd: string
    roadmap: string
    user_stories: string
  }
}

interface Project {
  id: string
  name: string
  date: string
  status: 'completed' | 'in-progress' | 'failed'
  orchestratorResponse?: NormalizedAgentResponse
  prdResponse?: NormalizedAgentResponse
  roadmapResponse?: NormalizedAgentResponse
  storiesResponse?: NormalizedAgentResponse
  opsResponse?: NormalizedAgentResponse
}

// Local storage helpers
const STORAGE_KEY = 'product_kickoff_projects'

function loadProjects(): Project[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

function saveProjects(projects: Project[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects))
}

// Sub-components (defined outside to prevent re-creation)
function DashboardView({ onNewProject, onViewProject, projects }: {
  onNewProject: () => void
  onViewProject: (project: Project) => void
  projects: Project[]
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <FiZap className="h-8 w-8 text-indigo-600" />
            <h1 className="text-4xl font-bold text-slate-900 dark:text-slate-100">
              Product Kickoff Crew
            </h1>
          </div>
          <p className="text-slate-600 dark:text-slate-400 text-lg">
            AI-powered product kickoff automation for product managers
          </p>
        </div>

        <div className="mb-8">
          <Button
            onClick={onNewProject}
            size="lg"
            className="bg-indigo-600 hover:bg-indigo-700 text-white"
          >
            <FiPlus className="h-5 w-5 mr-2" />
            New Product Kickoff
          </Button>
        </div>

        {projects.length === 0 ? (
          <Card className="border-2 border-dashed border-slate-300 dark:border-slate-700">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <FiPackage className="h-16 w-16 text-slate-400 mb-4" />
              <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-2">
                No projects yet
              </h3>
              <p className="text-slate-600 dark:text-slate-400 mb-4">
                Start your first product kickoff to see it here
              </p>
              <Button onClick={onNewProject} variant="outline">
                <FiPlus className="h-4 w-4 mr-2" />
                Create First Project
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <Card
                key={project.id}
                className="hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => onViewProject(project)}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg line-clamp-2 text-slate-900 dark:text-slate-100">
                      {project.name}
                    </CardTitle>
                    {project.status === 'completed' && (
                      <FiCheckCircle className="h-5 w-5 text-green-600 flex-shrink-0" />
                    )}
                    {project.status === 'in-progress' && (
                      <FiLoader className="h-5 w-5 text-blue-600 animate-spin flex-shrink-0" />
                    )}
                    {project.status === 'failed' && (
                      <FiAlertCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
                    )}
                  </div>
                  <CardDescription className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                    <FiCalendar className="h-4 w-4" />
                    {new Date(project.date).toLocaleDateString()}
                  </CardDescription>
                </CardHeader>
                <CardFooter>
                  <Badge
                    variant={project.status === 'completed' ? 'default' : 'secondary'}
                    className={
                      project.status === 'completed'
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100'
                        : project.status === 'failed'
                        ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100'
                        : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100'
                    }
                  >
                    {project.status === 'completed' ? 'Completed' : project.status === 'failed' ? 'Failed' : 'In Progress'}
                  </Badge>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function ProcessingView({ stages }: { stages: StageStatus[] }) {
  const completedCount = stages.filter(s => s.status === 'completed').length
  const progressPercent = (completedCount / stages.length) * 100

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
      <Card className="w-full max-w-3xl">
        <CardHeader>
          <CardTitle className="text-2xl text-slate-900 dark:text-slate-100">Processing Product Kickoff</CardTitle>
          <CardDescription className="text-slate-600 dark:text-slate-400">
            AI agents are working on your product requirements
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-slate-600 dark:text-slate-400">
              <span>Overall Progress</span>
              <span>{completedCount} of {stages.length} stages</span>
            </div>
            <Progress value={progressPercent} className="h-2" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {stages.map((stage, idx) => (
              <Card
                key={idx}
                className={`border-2 ${
                  stage.status === 'completed'
                    ? 'border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20'
                    : stage.status === 'in-progress'
                    ? 'border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20'
                    : stage.status === 'error'
                    ? 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${stage.color}`}>
                      {stage.status === 'in-progress' ? (
                        <FiLoader className="h-5 w-5 animate-spin" />
                      ) : stage.status === 'completed' ? (
                        <FiCheckCircle className="h-5 w-5" />
                      ) : stage.status === 'error' ? (
                        <FiAlertCircle className="h-5 w-5" />
                      ) : (
                        <FiClock className="h-5 w-5" />
                      )}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-slate-900 dark:text-slate-100">{stage.name}</h4>
                      <p className="text-sm text-slate-600 dark:text-slate-400 capitalize">
                        {stage.status === 'in-progress' ? 'Processing...' : stage.status}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function ResultsView({ project, onBack }: { project: Project; onBack: () => void }) {
  const [copiedSection, setCopiedSection] = useState<string | null>(null)

  const orchestratorResult = project.orchestratorResponse?.result as OrchestratorResult | undefined
  const prdResult = project.prdResponse?.result as PRDResult | undefined
  const roadmapResult = project.roadmapResponse?.result as PrioritizerResult | undefined
  const storiesResult = project.storiesResponse?.result as StoryMapperResult | undefined
  const opsResult = project.opsResponse?.result as ProductOpsResult | undefined

  const copyToClipboard = (text: string, section: string) => {
    navigator.clipboard.writeText(text)
    setCopiedSection(section)
    setTimeout(() => setCopiedSection(null), 2000)
  }

  const downloadAsMarkdown = () => {
    let markdown = `# ${project.name}\n\n`
    markdown += `Generated on: ${new Date(project.date).toLocaleDateString()}\n\n`

    if (opsResult) {
      markdown += `## Executive Summary\n\n${opsResult.deliverable_package.executive_summary}\n\n`
    }

    if (prdResult) {
      markdown += `## Problem Statement\n\n${prdResult.problem_statement}\n\n`
      markdown += `## User Personas\n\n`
      prdResult.user_personas.forEach(persona => {
        markdown += `### ${persona.name}\n`
        markdown += `- Demographics: ${persona.demographics}\n`
        markdown += `- Behaviors: ${persona.behaviors}\n`
        markdown += `- Needs: ${persona.needs}\n\n`
      })
    }

    const blob = new Blob([markdown], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${project.name.replace(/\s+/g, '_')}.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Button onClick={onBack} variant="ghost" className="mb-4">
            <FiArrowRight className="h-4 w-4 mr-2 rotate-180" />
            Back to Dashboard
          </Button>
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-2">
                {project.name}
              </h1>
              <p className="text-slate-600 dark:text-slate-400">
                Generated on {new Date(project.date).toLocaleDateString()}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={downloadAsMarkdown}
                variant="outline"
                size="sm"
              >
                <FiDownload className="h-4 w-4 mr-2" />
                Download
              </Button>
            </div>
          </div>
        </div>

        <Tabs defaultValue="summary" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:inline-grid">
            <TabsTrigger value="summary">
              <FiZap className="h-4 w-4 mr-2" />
              Summary
            </TabsTrigger>
            <TabsTrigger value="prd">
              <FiFileText className="h-4 w-4 mr-2" />
              PRD
            </TabsTrigger>
            <TabsTrigger value="roadmap">
              <FiTarget className="h-4 w-4 mr-2" />
              Roadmap
            </TabsTrigger>
            <TabsTrigger value="stories">
              <FiUsers className="h-4 w-4 mr-2" />
              User Stories
            </TabsTrigger>
            <TabsTrigger value="package">
              <FiPackage className="h-4 w-4 mr-2" />
              Package
            </TabsTrigger>
          </TabsList>

          <TabsContent value="summary" className="space-y-6">
            {orchestratorResult && opsResult && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-slate-900 dark:text-slate-100">Executive Summary</CardTitle>
                  <CardDescription className="text-slate-600 dark:text-slate-400">
                    High-level overview of the product kickoff
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    {opsResult.deliverable_package.executive_summary}
                  </p>

                  <Separator />

                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-3">Next Steps</h3>
                    <ul className="space-y-2">
                      {opsResult.deliverable_package.next_steps.map((step, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <FiCheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                          <span className="text-slate-700 dark:text-slate-300">{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {orchestratorResult.next_actions && (
                    <div>
                      <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-3">Recommended Actions</h3>
                      <ul className="space-y-2">
                        {orchestratorResult.next_actions.map((action, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <FiArrowRight className="h-5 w-5 text-indigo-600 flex-shrink-0 mt-0.5" />
                            <span className="text-slate-700 dark:text-slate-300">{action}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
                <CardFooter>
                  <Button
                    onClick={() => copyToClipboard(opsResult.deliverable_package.executive_summary, 'summary')}
                    variant="outline"
                    size="sm"
                  >
                    {copiedSection === 'summary' ? (
                      <>
                        <FiCheckCircle className="h-4 w-4 mr-2" />
                        Copied
                      </>
                    ) : (
                      <>
                        <FiCopy className="h-4 w-4 mr-2" />
                        Copy
                      </>
                    )}
                  </Button>
                </CardFooter>
              </Card>
            )}

            {orchestratorResult && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg text-slate-900 dark:text-slate-100">PRD Overview</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-slate-700 dark:text-slate-300 mb-3">
                      {orchestratorResult.prd_output.summary}
                    </p>
                    <div className="space-y-1">
                      {orchestratorResult.prd_output.key_features.map((feature, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-sm">
                          <FiCheckCircle className="h-4 w-4 text-green-600 flex-shrink-0 mt-0.5" />
                          <span className="text-slate-700 dark:text-slate-300">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg text-slate-900 dark:text-slate-100">Roadmap Overview</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-slate-700 dark:text-slate-300 mb-3">
                      {orchestratorResult.roadmap_output.summary}
                    </p>
                    <div className="space-y-1">
                      {orchestratorResult.roadmap_output.top_priorities.map((priority, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-sm">
                          <FiTarget className="h-4 w-4 text-indigo-600 flex-shrink-0 mt-0.5" />
                          <span className="text-slate-700 dark:text-slate-300">{priority}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>

          <TabsContent value="prd" className="space-y-6">
            {prdResult ? (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-slate-900 dark:text-slate-100">Problem Statement</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                      {prdResult.problem_statement}
                    </p>
                  </CardContent>
                </Card>

                <PersonasSection personas={prdResult.user_personas} />
                <FeaturesSection features={prdResult.features} />
                <MetricsSection metrics={prdResult.success_metrics} />
                <ConstraintsSection constraints={prdResult.technical_constraints} />
              </>
            ) : (
              <Card>
                <CardContent className="py-8 text-center text-slate-600 dark:text-slate-400">
                  <FiFileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>PRD details not available. Run a full workflow to generate detailed PRD.</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="roadmap" className="space-y-6">
            {roadmapResult ? (
              <>
                <RICEScoreTable features={roadmapResult.prioritized_features} />
                <CompetitiveAnalysis analysis={roadmapResult.competitive_analysis} />
                <RoadmapPhases phases={roadmapResult.roadmap_phases} />
                <RecommendationsSection recommendations={roadmapResult.strategic_recommendations} />
              </>
            ) : (
              <Card>
                <CardContent className="py-8 text-center text-slate-600 dark:text-slate-400">
                  <FiBarChart2 className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Roadmap details not available. Run a full workflow to generate detailed roadmap.</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="stories" className="space-y-6">
            {storiesResult ? (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-slate-900 dark:text-slate-100">Sprint Overview</CardTitle>
                    <CardDescription className="text-slate-600 dark:text-slate-400">
                      {storiesResult.total_story_count} stories totaling {storiesResult.total_estimated_points} story points
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {Object.entries(storiesResult.sprint_plan).map(([key, sprint]) => (
                        <Card key={key}>
                          <CardHeader>
                            <CardTitle className="text-base text-slate-900 dark:text-slate-100">
                              {key.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                            </CardTitle>
                            <CardDescription className="text-slate-600 dark:text-slate-400">
                              {sprint.total_points} points
                            </CardDescription>
                          </CardHeader>
                          <CardContent>
                            <p className="text-sm text-slate-700 dark:text-slate-300">{sprint.focus}</p>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <UserStoriesGrid stories={storiesResult.user_stories} />

                {storiesResult.technical_debt_stories.length > 0 && (
                  <TechnicalDebtSection debts={storiesResult.technical_debt_stories} />
                )}
              </>
            ) : (
              <Card>
                <CardContent className="py-8 text-center text-slate-600 dark:text-slate-400">
                  <FiUsers className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>User stories not available. Run a full workflow to generate user stories.</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="package" className="space-y-6">
            {opsResult ? (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-slate-900 dark:text-slate-100">Deliverable Package</CardTitle>
                    <CardDescription className="text-slate-600 dark:text-slate-400">
                      Complete product kickoff documentation and links
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">PRD Summary</h4>
                      <p className="text-sm text-slate-700 dark:text-slate-300">
                        {opsResult.deliverable_package.prd_summary}
                      </p>
                    </div>
                    <Separator />
                    <div>
                      <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">Roadmap Summary</h4>
                      <p className="text-sm text-slate-700 dark:text-slate-300">
                        {opsResult.deliverable_package.roadmap_summary}
                      </p>
                    </div>
                    <Separator />
                    <div>
                      <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">Stories Summary</h4>
                      <p className="text-sm text-slate-700 dark:text-slate-300">
                        {opsResult.deliverable_package.stories_summary}
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-slate-900 dark:text-slate-100">Document Links</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {Object.entries(opsResult.document_links).map(([key, url]) => (
                      <div key={key} className="flex items-center justify-between p-3 bg-slate-100 dark:bg-slate-800 rounded-lg">
                        <div className="flex items-center gap-2">
                          <FiFileText className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                          <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                            {key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                          </span>
                        </div>
                        <Button
                          onClick={() => window.open(url, '_blank')}
                          variant="ghost"
                          size="sm"
                        >
                          Open
                        </Button>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <StakeholderNotification notification={opsResult.stakeholder_notification} />
                <DistributionChecklist checklist={opsResult.distribution_checklist} />
              </>
            ) : (
              <Card>
                <CardContent className="py-8 text-center text-slate-600 dark:text-slate-400">
                  <FiPackage className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Package details not available. Run a full workflow to generate package.</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

// Helper components for Results view
function PersonasSection({ personas }: { personas: PRDPersona[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-slate-900 dark:text-slate-100">User Personas</CardTitle>
        <CardDescription className="text-slate-600 dark:text-slate-400">
          Target user segments for this product
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {personas.map((persona, idx) => (
            <Card key={idx} className="bg-slate-50 dark:bg-slate-800/50">
              <CardHeader>
                <CardTitle className="text-base text-slate-900 dark:text-slate-100">{persona.name}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div>
                  <p className="font-semibold text-slate-700 dark:text-slate-300">Demographics</p>
                  <p className="text-slate-600 dark:text-slate-400">{persona.demographics}</p>
                </div>
                <div>
                  <p className="font-semibold text-slate-700 dark:text-slate-300">Behaviors</p>
                  <p className="text-slate-600 dark:text-slate-400">{persona.behaviors}</p>
                </div>
                <div>
                  <p className="font-semibold text-slate-700 dark:text-slate-300">Needs</p>
                  <p className="text-slate-600 dark:text-slate-400">{persona.needs}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function FeaturesSection({ features }: { features: PRDFeature[] }) {
  const [expandedFeatures, setExpandedFeatures] = useState<Set<number>>(new Set())

  const toggleFeature = (idx: number) => {
    const newSet = new Set(expandedFeatures)
    if (newSet.has(idx)) {
      newSet.delete(idx)
    } else {
      newSet.add(idx)
    }
    setExpandedFeatures(newSet)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-slate-900 dark:text-slate-100">Features</CardTitle>
        <CardDescription className="text-slate-600 dark:text-slate-400">
          Core product features and capabilities
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {features.map((feature, idx) => (
          <Collapsible
            key={idx}
            open={expandedFeatures.has(idx)}
            onOpenChange={() => toggleFeature(idx)}
          >
            <Card className="bg-slate-50 dark:bg-slate-800/50">
              <CollapsibleTrigger className="w-full">
                <CardHeader className="cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base text-slate-900 dark:text-slate-100">{feature.name}</CardTitle>
                    {expandedFeatures.has(idx) ? (
                      <FiChevronUp className="h-5 w-5 text-slate-600 dark:text-slate-400" />
                    ) : (
                      <FiChevronDown className="h-5 w-5 text-slate-600 dark:text-slate-400" />
                    )}
                  </div>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent className="space-y-3 text-sm pt-0">
                  <div>
                    <p className="font-semibold text-slate-700 dark:text-slate-300">Description</p>
                    <p className="text-slate-600 dark:text-slate-400">{feature.description}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-700 dark:text-slate-300">User Value</p>
                    <p className="text-slate-600 dark:text-slate-400">{feature.user_value}</p>
                  </div>
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>
        ))}
      </CardContent>
    </Card>
  )
}

function MetricsSection({ metrics }: { metrics: PRDMetric[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-slate-900 dark:text-slate-100">Success Metrics</CardTitle>
        <CardDescription className="text-slate-600 dark:text-slate-400">
          Key performance indicators and targets
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-slate-900 dark:text-slate-100">Metric</TableHead>
              <TableHead className="text-slate-900 dark:text-slate-100">Target</TableHead>
              <TableHead className="text-slate-900 dark:text-slate-100">Measurement</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {metrics.map((metric, idx) => (
              <TableRow key={idx}>
                <TableCell className="font-medium text-slate-900 dark:text-slate-100">{metric.metric}</TableCell>
                <TableCell className="text-slate-700 dark:text-slate-300">{metric.target}</TableCell>
                <TableCell className="text-slate-700 dark:text-slate-300">{metric.measurement}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}

function ConstraintsSection({ constraints }: { constraints: string[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-slate-900 dark:text-slate-100">Technical Constraints</CardTitle>
        <CardDescription className="text-slate-600 dark:text-slate-400">
          Technical considerations and limitations
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2">
          {constraints.map((constraint, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <FiAlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <span className="text-slate-700 dark:text-slate-300">{constraint}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}

function RICEScoreTable({ features }: { features: PrioritizedFeature[] }) {
  const [sortField, setSortField] = useState<keyof PrioritizedFeature>('priority_rank')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')

  const sorted = [...features].sort((a, b) => {
    const aVal = a[sortField]
    const bVal = b[sortField]
    const multiplier = sortDir === 'asc' ? 1 : -1
    if (typeof aVal === 'number' && typeof bVal === 'number') {
      return (aVal - bVal) * multiplier
    }
    return String(aVal).localeCompare(String(bVal)) * multiplier
  })

  const toggleSort = (field: keyof PrioritizedFeature) => {
    if (sortField === field) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDir('asc')
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-slate-900 dark:text-slate-100">RICE Scoring</CardTitle>
        <CardDescription className="text-slate-600 dark:text-slate-400">
          Feature prioritization using RICE framework (Reach, Impact, Confidence, Effort)
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="w-full">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead
                  className="cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100"
                  onClick={() => toggleSort('priority_rank')}
                >
                  Rank
                </TableHead>
                <TableHead
                  className="cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100"
                  onClick={() => toggleSort('feature_name')}
                >
                  Feature
                </TableHead>
                <TableHead
                  className="cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100"
                  onClick={() => toggleSort('rice_score')}
                >
                  RICE Score
                </TableHead>
                <TableHead className="text-slate-900 dark:text-slate-100">Reach</TableHead>
                <TableHead className="text-slate-900 dark:text-slate-100">Impact</TableHead>
                <TableHead className="text-slate-900 dark:text-slate-100">Confidence</TableHead>
                <TableHead className="text-slate-900 dark:text-slate-100">Effort</TableHead>
                <TableHead className="text-slate-900 dark:text-slate-100">Phase</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sorted.map((feature, idx) => (
                <TableRow key={idx}>
                  <TableCell className="font-medium text-slate-900 dark:text-slate-100">
                    {feature.priority_rank}
                  </TableCell>
                  <TableCell className="text-slate-900 dark:text-slate-100">
                    <div>
                      <p className="font-medium">{feature.feature_name}</p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                        {feature.rationale}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell className="text-slate-900 dark:text-slate-100">
                    <Badge className="bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-100">
                      {feature.rice_score}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-slate-700 dark:text-slate-300">{feature.reach}</TableCell>
                  <TableCell className="text-slate-700 dark:text-slate-300">{feature.impact}</TableCell>
                  <TableCell className="text-slate-700 dark:text-slate-300">{feature.confidence}%</TableCell>
                  <TableCell className="text-slate-700 dark:text-slate-300">{feature.effort}</TableCell>
                  <TableCell>
                    <Badge
                      variant="secondary"
                      className={
                        feature.phase === 'MVP'
                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100'
                          : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100'
                      }
                    >
                      {feature.phase}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}

function CompetitiveAnalysis({ analysis }: {
  analysis: {
    competitors: Competitor[]
    market_gap: string
    differentiation_strategy: string
  }
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-slate-900 dark:text-slate-100">Competitive Analysis</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {analysis.competitors.map((competitor, idx) => (
            <Card key={idx} className="bg-slate-50 dark:bg-slate-800/50">
              <CardHeader>
                <CardTitle className="text-base text-slate-900 dark:text-slate-100">{competitor.name}</CardTitle>
                <CardDescription className="text-slate-600 dark:text-slate-400">
                  {competitor.market_position}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div>
                  <p className="font-semibold text-green-700 dark:text-green-300 mb-1">Strengths</p>
                  <ul className="space-y-1">
                    {competitor.strengths.map((strength, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <FiCheckCircle className="h-4 w-4 text-green-600 flex-shrink-0 mt-0.5" />
                        <span className="text-slate-600 dark:text-slate-400">{strength}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="font-semibold text-red-700 dark:text-red-300 mb-1">Weaknesses</p>
                  <ul className="space-y-1">
                    {competitor.weaknesses.map((weakness, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <FiAlertCircle className="h-4 w-4 text-red-600 flex-shrink-0 mt-0.5" />
                        <span className="text-slate-600 dark:text-slate-400">{weakness}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Separator />

        <div className="space-y-3">
          <div>
            <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">Market Gap</h4>
            <p className="text-slate-700 dark:text-slate-300">{analysis.market_gap}</p>
          </div>
          <div>
            <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">Differentiation Strategy</h4>
            <p className="text-slate-700 dark:text-slate-300">{analysis.differentiation_strategy}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function RoadmapPhases({ phases }: {
  phases: {
    mvp: string[]
    phase_1: string[]
    phase_2: string[]
  }
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-slate-900 dark:text-slate-100">Roadmap Phases</CardTitle>
        <CardDescription className="text-slate-600 dark:text-slate-400">
          Feature delivery timeline
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
            <CardHeader>
              <CardTitle className="text-base text-slate-900 dark:text-slate-100">MVP</CardTitle>
              <CardDescription className="text-slate-600 dark:text-slate-400">
                Minimum Viable Product
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {phases.mvp.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm">
                    <FiCheckCircle className="h-4 w-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span className="text-slate-700 dark:text-slate-300">{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
            <CardHeader>
              <CardTitle className="text-base text-slate-900 dark:text-slate-100">Phase 1</CardTitle>
              <CardDescription className="text-slate-600 dark:text-slate-400">
                Early enhancements
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {phases.phase_1.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm">
                    <FiClock className="h-4 w-4 text-blue-600 flex-shrink-0 mt-0.5" />
                    <span className="text-slate-700 dark:text-slate-300">{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className="bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700">
            <CardHeader>
              <CardTitle className="text-base text-slate-900 dark:text-slate-100">Phase 2</CardTitle>
              <CardDescription className="text-slate-600 dark:text-slate-400">
                Future features
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {phases.phase_2.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm">
                    <FiClock className="h-4 w-4 text-slate-600 dark:text-slate-400 flex-shrink-0 mt-0.5" />
                    <span className="text-slate-700 dark:text-slate-300">{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </CardContent>
    </Card>
  )
}

function RecommendationsSection({ recommendations }: { recommendations: string[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-slate-900 dark:text-slate-100">Strategic Recommendations</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-3">
          {recommendations.map((rec, idx) => (
            <li key={idx} className="flex items-start gap-3">
              <div className="p-1 bg-indigo-100 dark:bg-indigo-900 rounded-lg flex-shrink-0 mt-0.5">
                <FiZap className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              </div>
              <span className="text-slate-700 dark:text-slate-300">{rec}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}

function UserStoriesGrid({ stories }: { stories: UserStory[] }) {
  const [expandedStories, setExpandedStories] = useState<Set<string>>(new Set())

  const toggleStory = (id: string) => {
    const newSet = new Set(expandedStories)
    if (newSet.has(id)) {
      newSet.delete(id)
    } else {
      newSet.add(id)
    }
    setExpandedStories(newSet)
  }

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100">User Stories</h3>
      <div className="grid grid-cols-1 gap-4">
        {stories.map((story) => (
          <Collapsible
            key={story.story_id}
            open={expandedStories.has(story.story_id)}
            onOpenChange={() => toggleStory(story.story_id)}
          >
            <Card className="hover:shadow-md transition-shadow">
              <CollapsibleTrigger className="w-full">
                <CardHeader className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                  <div className="flex items-start justify-between gap-4">
                    <div className="text-left flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline" className="text-slate-900 dark:text-slate-100">
                          {story.story_id}
                        </Badge>
                        <Badge
                          className={
                            story.priority === 'High'
                              ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100'
                              : story.priority === 'Medium'
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-100'
                              : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100'
                          }
                        >
                          {story.priority}
                        </Badge>
                        <Badge variant="secondary" className="text-slate-900 dark:text-slate-100">
                          {story.story_points} pts
                        </Badge>
                      </div>
                      <CardTitle className="text-base text-slate-900 dark:text-slate-100">{story.title}</CardTitle>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 italic">
                        {story.user_story}
                      </p>
                    </div>
                    {expandedStories.has(story.story_id) ? (
                      <FiChevronUp className="h-5 w-5 text-slate-600 dark:text-slate-400 flex-shrink-0" />
                    ) : (
                      <FiChevronDown className="h-5 w-5 text-slate-600 dark:text-slate-400 flex-shrink-0" />
                    )}
                  </div>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent className="space-y-4 pt-0">
                  <Separator />
                  <div>
                    <h5 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">Acceptance Criteria</h5>
                    <ul className="space-y-2">
                      {story.acceptance_criteria.map((criteria, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm">
                          <FiCheckCircle className="h-4 w-4 text-green-600 flex-shrink-0 mt-0.5" />
                          <span className="text-slate-700 dark:text-slate-300">{criteria}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="flex flex-wrap gap-4 text-sm">
                    <div>
                      <span className="font-semibold text-slate-900 dark:text-slate-100">Sprint:</span>{' '}
                      <span className="text-slate-700 dark:text-slate-300">{story.sprint_recommendation}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-slate-900 dark:text-slate-100">Epic:</span>{' '}
                      <span className="text-slate-700 dark:text-slate-300">{story.epic}</span>
                    </div>
                  </div>
                  {story.dependencies.length > 0 && (
                    <div>
                      <span className="font-semibold text-slate-900 dark:text-slate-100 text-sm">Dependencies:</span>{' '}
                      <span className="text-slate-700 dark:text-slate-300 text-sm">
                        {story.dependencies.join(', ')}
                      </span>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2">
                    {story.labels.map((label, idx) => (
                      <Badge key={idx} variant="secondary" className="text-xs">
                        {label}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>
        ))}
      </div>
    </div>
  )
}

function TechnicalDebtSection({ debts }: { debts: TechnicalDebt[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-slate-900 dark:text-slate-100">Technical Debt</CardTitle>
        <CardDescription className="text-slate-600 dark:text-slate-400">
          Technical work to be addressed
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {debts.map((debt) => (
            <Card key={debt.story_id} className="bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="outline" className="text-slate-900 dark:text-slate-100">{debt.story_id}</Badge>
                      <Badge
                        className={
                          debt.impact === 'High'
                            ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-100'
                        }
                      >
                        {debt.impact} Impact
                      </Badge>
                    </div>
                    <CardTitle className="text-base text-slate-900 dark:text-slate-100">{debt.title}</CardTitle>
                  </div>
                  <FiAlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0" />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-700 dark:text-slate-300">{debt.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function StakeholderNotification({ notification }: {
  notification: {
    subject: string
    body: string
    recipients_suggested: string[]
    send_status: string
  }
}) {
  const [copiedEmail, setCopiedEmail] = useState(false)

  const copyEmail = () => {
    const emailText = `Subject: ${notification.subject}\n\n${notification.body}`
    navigator.clipboard.writeText(emailText)
    setCopiedEmail(true)
    setTimeout(() => setCopiedEmail(false), 2000)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-slate-900 dark:text-slate-100">Stakeholder Notification</CardTitle>
        <CardDescription className="text-slate-600 dark:text-slate-400">
          Email notification for stakeholders
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label className="text-slate-900 dark:text-slate-100">Subject</Label>
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mt-1">
            {notification.subject}
          </p>
        </div>
        <div>
          <Label className="text-slate-900 dark:text-slate-100">Recipients</Label>
          <div className="flex flex-wrap gap-2 mt-1">
            {notification.recipients_suggested.map((recipient, idx) => (
              <Badge key={idx} variant="secondary">
                {recipient}
              </Badge>
            ))}
          </div>
        </div>
        <div>
          <Label className="text-slate-900 dark:text-slate-100">Message</Label>
          <ScrollArea className="h-64 w-full border border-slate-200 dark:border-slate-700 rounded-lg p-4 mt-1 bg-slate-50 dark:bg-slate-800/50">
            <pre className="text-sm whitespace-pre-wrap text-slate-700 dark:text-slate-300">
              {notification.body}
            </pre>
          </ScrollArea>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            className={
              notification.send_status === 'sent'
                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100'
                : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100'
            }
          >
            {notification.send_status === 'sent' ? 'Sent' : 'Draft'}
          </Badge>
        </div>
      </CardContent>
      <CardFooter className="flex gap-2">
        <Button onClick={copyEmail} variant="outline" size="sm">
          {copiedEmail ? (
            <>
              <FiCheckCircle className="h-4 w-4 mr-2" />
              Copied
            </>
          ) : (
            <>
              <FiCopy className="h-4 w-4 mr-2" />
              Copy Email
            </>
          )}
        </Button>
        <Button variant="outline" size="sm">
          <FiMail className="h-4 w-4 mr-2" />
          Open in Email Client
        </Button>
      </CardFooter>
    </Card>
  )
}

function DistributionChecklist({ checklist }: {
  checklist: Array<{
    item: string
    status: string
    owner: string
  }>
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-slate-900 dark:text-slate-100">Distribution Checklist</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {checklist.map((item, idx) => (
            <div
              key={idx}
              className="flex items-start gap-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg"
            >
              {item.status === 'complete' ? (
                <FiCheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
              ) : (
                <FiClock className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
              )}
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{item.item}</p>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">Owner: {item.owner}</p>
              </div>
              <Badge
                className={
                  item.status === 'complete'
                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100'
                    : 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-100'
                }
              >
                {item.status}
              </Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

// Main component
export default function Home() {
  const [view, setView] = useState<'dashboard' | 'input' | 'processing' | 'results'>('dashboard')
  const [projects, setProjects] = useState<Project[]>([])
  const [currentProject, setCurrentProject] = useState<Project | null>(null)
  const [productIdea, setProductIdea] = useState('')
  const [contextNotes, setContextNotes] = useState('')
  const [isInputModalOpen, setIsInputModalOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [stages, setStages] = useState<StageStatus[]>([
    { name: 'PRD Builder', status: 'pending', color: 'bg-indigo-100 dark:bg-indigo-900' },
    { name: 'Prioritizer', status: 'pending', color: 'bg-purple-100 dark:bg-purple-900' },
    { name: 'Story Mapper', status: 'pending', color: 'bg-blue-100 dark:bg-blue-900' },
    { name: 'Product Ops', status: 'pending', color: 'bg-green-100 dark:bg-green-900' }
  ])

  useEffect(() => {
    setProjects(loadProjects())
  }, [])

  const handleNewProject = () => {
    setProductIdea('')
    setContextNotes('')
    setIsInputModalOpen(true)
  }

  const handleViewProject = (project: Project) => {
    setCurrentProject(project)
    setView('results')
  }

  const handleLaunchKickoff = async () => {
    if (productIdea.trim().length < 50) {
      setError('Please provide a more detailed product idea (at least 50 characters)')
      return
    }

    setError(null)
    setIsInputModalOpen(false)
    setView('processing')

    const newProject: Project = {
      id: Date.now().toString(),
      name: productIdea.slice(0, 100),
      date: new Date().toISOString(),
      status: 'in-progress'
    }

    setCurrentProject(newProject)

    setStages([
      { name: 'PRD Builder', status: 'pending', color: 'bg-indigo-100 dark:bg-indigo-900' },
      { name: 'Prioritizer', status: 'pending', color: 'bg-purple-100 dark:bg-purple-900' },
      { name: 'Story Mapper', status: 'pending', color: 'bg-blue-100 dark:bg-blue-900' },
      { name: 'Product Ops', status: 'pending', color: 'bg-green-100 dark:bg-green-900' }
    ])

    try {
      setStages(prev => prev.map((s, idx) => idx === 0 ? { ...s, status: 'in-progress' } : s))

      const message = contextNotes
        ? `${productIdea}\n\nAdditional context: ${contextNotes}`
        : productIdea

      const orchestratorResult = await callAIAgent(message, ORCHESTRATOR_AGENT_ID)

      if (!orchestratorResult.success || orchestratorResult.response.status === 'error') {
        throw new Error(orchestratorResult.error || orchestratorResult.response.message || 'Orchestrator failed')
      }

      setStages(prev => prev.map((s, idx) => idx === 0 ? { ...s, status: 'completed' } : s))

      newProject.orchestratorResponse = orchestratorResult.response

      for (let i = 1; i < 4; i++) {
        setStages(prev => prev.map((s, idx) => idx === i ? { ...s, status: 'in-progress' } : s))
        await new Promise(resolve => setTimeout(resolve, 1500))
        setStages(prev => prev.map((s, idx) => idx === i ? { ...s, status: 'completed' } : s))
      }

      newProject.status = 'completed'
      setCurrentProject(newProject)

      const updatedProjects = [newProject, ...projects]
      setProjects(updatedProjects)
      saveProjects(updatedProjects)

      setTimeout(() => {
        setView('results')
      }, 500)

    } catch (err) {
      console.error('Error during kickoff:', err)
      setError(err instanceof Error ? err.message : 'An error occurred during the kickoff process')

      setStages(prev => prev.map(s =>
        s.status === 'in-progress' ? { ...s, status: 'error' } : s
      ))

      newProject.status = 'failed'
      setCurrentProject(newProject)

      const updatedProjects = [newProject, ...projects]
      setProjects(updatedProjects)
      saveProjects(updatedProjects)
    }
  }

  const handleBackToDashboard = () => {
    setView('dashboard')
    setCurrentProject(null)
    setError(null)
  }

  return (
    <>
      {view === 'dashboard' && (
        <DashboardView
          onNewProject={handleNewProject}
          onViewProject={handleViewProject}
          projects={projects}
        />
      )}

      {view === 'processing' && (
        <div>
          <ProcessingView stages={stages} />
          {error && (
            <div className="fixed bottom-4 right-4 max-w-md">
              <Card className="border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <FiAlertCircle className="h-5 w-5 text-red-600" />
                    <CardTitle className="text-base text-red-900 dark:text-red-100">Error</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
                </CardContent>
                <CardFooter>
                  <Button onClick={handleBackToDashboard} variant="outline" size="sm">
                    Back to Dashboard
                  </Button>
                </CardFooter>
              </Card>
            </div>
          )}
        </div>
      )}

      {view === 'results' && currentProject && (
        <ResultsView project={currentProject} onBack={handleBackToDashboard} />
      )}

      <Dialog open={isInputModalOpen} onOpenChange={setIsInputModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-slate-900 dark:text-slate-100">New Product Kickoff</DialogTitle>
            <DialogDescription className="text-slate-600 dark:text-slate-400">
              Describe your product idea and let AI agents create a complete kickoff package
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="product-idea" className="text-slate-900 dark:text-slate-100">
                Product Idea <span className="text-red-600">*</span>
              </Label>
              <Textarea
                id="product-idea"
                placeholder="e.g., AI-powered curriculum builder for developers that automatically generates learning paths based on skill gaps"
                value={productIdea}
                onChange={(e) => setProductIdea(e.target.value)}
                rows={6}
                className="resize-none"
              />
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {productIdea.length} characters (minimum 50 recommended)
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="context-notes" className="text-slate-900 dark:text-slate-100">
                Additional Context <span className="text-slate-600 dark:text-slate-400">(optional)</span>
              </Label>
              <Textarea
                id="context-notes"
                placeholder="Any additional context, constraints, or requirements..."
                value={contextNotes}
                onChange={(e) => setContextNotes(e.target.value)}
                rows={4}
                className="resize-none"
              />
            </div>
            {error && (
              <div className="flex items-start gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <FiAlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
              </div>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsInputModalOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleLaunchKickoff}
              className="bg-indigo-600 hover:bg-indigo-700 text-white"
              disabled={productIdea.trim().length === 0}
            >
              <FiZap className="h-4 w-4 mr-2" />
              Launch Product Kickoff
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
