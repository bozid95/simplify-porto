export interface StackItem {
  name: string;
  count: number;
}

const canonicalTechNames: Record<string, string> = {
  nextjs: "Next.js",
  next: "Next.js",
  react: "React",
  vue: "Vue.js",
  vuejs: "Vue.js",
  typescript: "TypeScript",
  ts: "TypeScript",
  javascript: "JavaScript",
  js: "JavaScript",
  tailwindcss: "Tailwind CSS",
  tailwind: "Tailwind CSS",
  supabase: "Supabase",
  postgresql: "PostgreSQL",
  postgres: "PostgreSQL",
  nodejs: "Node.js",
  node: "Node.js",
  nest: "NestJS",
  nestjs: "NestJS",
  express: "Express.js",
  expressjs: "Express.js",
  mongodb: "MongoDB",
  redis: "Redis",
  prisma: "Prisma",
  html: "HTML",
  css: "CSS",
  scss: "SCSS",
  sass: "Sass",
  sql: "SQL",
  rest: "REST API",
  restapi: "REST API",
  grpc: "gRPC",
  aws: "AWS",
  gcp: "GCP",
  linux: "Linux",
  nginx: "Nginx",
  rabbitmq: "RabbitMQ",
  kafka: "Kafka",
  firebase: "Firebase",
  vercel: "Vercel",
  github: "GitHub",
  figma: "Figma",
  docker: "Docker",
  graphql: "GraphQL",
  laravel: "Laravel",
  php: "PHP",
  go: "Go",
  golang: "Go",
  n8n: "n8n",
};

function normalizeTechKey(label: string): string {
  return label.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

export function extractTechStack(
  projects: Array<{ tech_stack?: string[] | null }> | null | undefined,
): StackItem[] {
  const counts = new Map<string, StackItem>();

  for (const project of projects ?? []) {
    for (const rawTech of project.tech_stack ?? []) {
      const trimmed = rawTech.trim();
      if (!trimmed) continue;

      const key = normalizeTechKey(trimmed);
      const displayName = canonicalTechNames[key] ?? trimmed;
      const canonicalKey = normalizeTechKey(displayName);
      const existing = counts.get(canonicalKey);

      counts.set(canonicalKey, {
        name: existing?.name ?? displayName,
        count: (existing?.count ?? 0) + 1,
      });
    }
  }

  return Array.from(counts.values()).sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name),
  );
}
