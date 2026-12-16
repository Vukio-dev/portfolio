import { createPortfolio, type Portfolio } from "@/domain/portfolio";

const validatedSpecimenPortfolio = createPortfolio({
  vukio: {
    fullName: "Darío Martínez Kostyuk",
    alias: "Vukio",
    domain: "vukio.dev",
    headline:
      "Ingeniería Informática · Rust, Kubernetes, Linux y Self-hosting.",
    bio: "Estudiante de Ingeniería Informática enfocado en aplicaciones multiplataforma y herramientas en Rust, self-hosting, Kubernetes y desarrollo cloud.",
    location: "Córdoba, España",
    cvUrl: "/darioMartinezKostyukCV.pdf",
    portraitSrc: "/dario-asl.jpg",
    portraitAlt: "Retrato de Darío Martínez Kostyuk",
  },
  technologies: [
    { id: "rust", name: "Rust" },
    { id: "kubernetes", name: "Kubernetes" },
    { id: "talos-linux", name: "Talos Linux" },
    { id: "linux", name: "Linux" },
    { id: "ebpf", name: "eBPF" },
    { id: "cilium", name: "Cilium" },
    { id: "fluxcd", name: "FluxCD" },
  ],
  trajectory: {
    milestones: [
      {
        id: "aula-software-libre",
        title: "Coordinación de infraestructura y talleres",
        organization: "Aula de Software Libre · UCO",
        category: "community",
        startDate: "10-2022",
        endDate: "ongoing",
        summary:
          "Administración de servicios libres universitarios y formación práctica en Linux y contenedores.",
        featured: true,
      },
      {
        id: "salmorejotech",
        title: "Infraestructura y organización técnica",
        organization: "SalmorejoTech",
        category: "community",
        startDate: "02-2023",
        endDate: "ongoing",
        summary:
          "Operación de plataforma web y soporte técnico para el congreso tecnológico anual en Córdoba.",
        featured: true,
      },
      {
        id: "uco-ingenieria-informatica",
        title: "Grado en Ingeniería Informática",
        organization: "Universidad de Córdoba (UCO)",
        category: "academic",
        startDate: "09-2021",
        endDate: "06-2025",
        summary:
          "Especialización en arquitectura de computadores, redes y sistemas operativos POSIX.",
        featured: true,
      },
      {
        id: "sistemas-linux-experiencia",
        title: "Ingeniería de sistemas e infraestructura Linux",
        organization: "Laboratorio de Sistemas y Redes",
        category: "experience",
        startDate: "06-2024",
        endDate: "05-2025",
        summary:
          "Automatización declarativa de servidores Linux, políticas de red e instrumentación de servicios en contenedores.",
        featured: true,
      },
    ],
  },
  activities: [
    {
      id: "talleres-linux-autoalojamiento",
      title: "Talleres prácticos de Linux y autoalojamiento",
      role: "Coordinador",
      organization: "Aula de Software Libre · UCO",
      startDate: "09-2023",
      endDate: "ongoing",
      summary:
        "Diseño e impartición de talleres prácticos sobre administración de Linux, contenedores y servicios libres autoalojados para la comunidad universitaria.",
      imageSrc: "/dario-asl.jpg",
      imageAlt:
        "Darío Martínez Kostyuk en las sesiones del Aula de Software Libre",
      url: "https://www.uco.es/aulasoftwarelibre",
      milestoneId: "aula-software-libre",
      technologyIds: ["linux", "kubernetes", "talos-linux"],
      featured: true,
    },
    {
      id: "salmorejotech-2026",
      title: "SalmorejoTech 2026",
      role: "Coordinador general",
      organization: "SalmorejoTech",
      startDate: "2026",
      summary:
        "Dirección integral de la edición anual del congreso tecnológico en Córdoba, liderazgo de equipos de trabajo y planificación estratégica del evento.",
      url: "https://salmorejo.tech/2026",
      featured: true,
    },
    {
      id: "jornadas-observabilidad-ebpf",
      title: "Jornadas técnicas de contenedores y redes en Linux",
      role: "Ponente y organizador",
      organization: "Aula de Software Libre · UCO",
      startDate: "09-2024",
      endDate: "06-2025",
      summary:
        "Ciclo de sesiones técnicas sobre aislamiento en espacio de usuario, políticas de red verificables con eBPF y despliegue declarativo.",
      milestoneId: "aula-software-libre",
      technologyIds: ["linux", "ebpf", "cilium"],
      featured: true,
    },
  ],
  projects: [
    {
      id: "vukio-homelab",
      title: "Clúster Kubernetes bare-metal",
      summary:
        "Clúster declarativo autoalojado sobre nodos Talos Linux inmutables, red eBPF con Cilium y reconciliación continua mediante FluxCD sin acceso SSH imperativo.",
      status: "self-hosted",
      startDate: "2024",
      endDate: "ongoing",
      technologyIds: ["kubernetes", "talos-linux", "cilium", "fluxcd"],
      milestoneId: "aula-software-libre",
      links: {
        repositoryUrl: "https://github.com/Vukio-dev/vukio-homelab",
        documentationUrl: "https://docs.vukio.dev/homelab",
        deploymentUrl: "https://status.vukio.dev",
      },
      diagram: {
        alt: "Topología de red del clúster bare-metal: ingreso TLS hacia malla Cilium eBPF, plano Talos Linux y reconciliación FluxCD",
        caption:
          "Diagrama opcional sobre fondo claro con mezcla multiplicativa en modo claro y radio interior concéntrico (28px − 20px = 8px).",
      },
      featured: true,
    },
    {
      id: "k8s-lease-warden",
      title: "k8s-lease-warden — Operador de concesiones",
      summary:
        "Controlador experimental en Rust para vigilar renovación de leases críticos y drenaje ordenado en nodos domésticos con energía acotada.",
      status: "wip",
      startDate: "2026",
      endDate: "ongoing",
      technologyIds: ["rust", "kubernetes"],
      links: {
        repositoryUrl: "https://github.com/Vukio-dev/k8s-lease-warden",
      },
      featured: true,
    },
    {
      id: "ferrum-ctl",
      title: "ferrum-ctl — Diagnóstico CLI para nodos Linux",
      summary:
        "Herramienta de línea de comandos escrita en Rust sin dependencias de tiempo de ejecución para auditar presión de memoria PSI, cgroups v2 y latencia de sockets.",
      status: "open-source",
      startDate: "2025",
      technologyIds: ["rust", "linux", "ebpf"],
      links: {
        repositoryUrl: "https://github.com/Vukio-dev/ferrum-ctl",
        documentationUrl: "https://docs.rs/ferrum-ctl",
      },
      featured: true,
    },
    {
      id: "salmorejotech-infra",
      title: "Plataforma declarativa para SalmorejoTech",
      summary:
        "Despliegue reproducible y observabilidad ligera para soportar picos de tráfico durante la apertura de entradas y publicación de agenda.",
      status: "production",
      startDate: "2024",
      technologyIds: ["kubernetes", "linux", "rust"],
      milestoneId: "salmorejotech",
      links: {
        repositoryUrl: "https://github.com/SalmorejoTech/plataforma",
        deploymentUrl: "https://salmorejotech.com",
      },
      featured: true,
    },
    {
      id: "netlab-linux",
      title: "netlab-linux — Topologías clásicas de prácticas",
      summary:
        "Conjunto inicial de guiones de red y laboratorios POSIX empleado antes de migrar los entornos docentes hacia imágenes inmutables y contenedores.",
      status: "archived",
      startDate: "2022",
      endDate: "2023",
      technologyIds: ["linux"],
      milestoneId: "uco-ingenieria-informatica",
      links: {
        repositoryUrl: "https://github.com/Vukio-dev/netlab-linux",
      },
      featured: false,
    },
  ],
  certifications: [
    {
      id: "specimen-aptis-c1",
      title: "Aptis ESOL International — Nivel C1",
      issuer: "British Council",
      category: "language",
      issuedDate: "11-12-2026",
      summary:
        "Acreditación oficial British Council Aptis Level 2 Certificate in ESOL International (MCER/CEFR C1). Puntuación global 177/200 con perfil de destrezas en Listening C1 (48/50) y Reading C1 (44/50).",
      featured: true,
    },
    {
      id: "specimen-k8s-admin",
      title: "Administración declarativa de clústeres Kubernetes",
      issuer: "Linux Foundation",
      category: "technical",
      issuedDate: "06-2025",
      summary:
        "Acreditación práctica en operación de planos de control, redes de contenedores y políticas de seguridad sobre clústeres Linux.",
      documentSrc: "/certifications/specimen-k8s-admin.pdf",
      credentialUrl:
        "https://trainingportal.linuxfoundation.org/verify/specimen-cka",
      milestoneId: "aula-software-libre",
      technologyIds: ["kubernetes", "linux"],
      featured: true,
    },
    {
      id: "specimen-rust-systems",
      title: "Sistemas concurrentes y seguridad de memoria en Rust",
      issuer: "Universidad de Córdoba (UCO)",
      category: "course",
      issuedDate: "02-2025",
      summary:
        "Curso reglado con diploma en diseño de utilidades de sistemas, concurrencia sin carreras de datos y perfilado en Linux.",
      milestoneId: "uco-ingenieria-informatica",
      technologyIds: ["rust", "linux"],
      featured: false,
    },
  ],
});

if (!validatedSpecimenPortfolio.ok) {
  throw new Error(
    `Invalid /brand Portfolio fixture: ${validatedSpecimenPortfolio.errors.join("; ")}`,
  );
}

export const BRAND_SPECIMEN_PORTFOLIO: Portfolio =
  validatedSpecimenPortfolio.portfolio;
