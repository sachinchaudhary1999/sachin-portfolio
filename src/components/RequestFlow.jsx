import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiExternalLink, FiPlay, FiRotateCcw } from "react-icons/fi";
import { useMediaQuery, usePrefersReducedMotion } from "../hooks/useMediaQuery";
import { getProject } from "../data/projects";

const WORKFLOWS = {
  biterush: [
    {
      label: "Discover",
      title: "Find a restaurant",
      description: "Customers browse restaurants, cuisines, and menus before choosing what to order.",
      engineering: "Location-aware discovery, restaurant search, and menu views connect the React client to the API.",
    },
    {
      label: "Cart",
      title: "Build an order",
      description: "Customers add dishes, review the cart, and submit an order for fulfillment.",
      engineering: "The cart and order lifecycle carry validated items between customer and restaurant workflows.",
    },
    {
      label: "Payment",
      title: "Complete checkout",
      description: "The checkout flow supports payment through the configured payment providers.",
      engineering: "Stripe and Razorpay integrations support the payment and verification workflow.",
    },
    {
      label: "Tracking",
      title: "Follow order status",
      description: "Customers can check progress after placing an order.",
      engineering: "Order status management connects customer views with restaurant order operations.",
    },
  ],
  travelnest: [
    {
      label: "Search",
      title: "Find a stay",
      description: "Guests browse properties and search for a place that fits their destination and plans.",
      engineering: "Property listings, search, and filters shape the guest discovery experience.",
    },
    {
      label: "Availability",
      title: "Check requested dates",
      description: "Guests select a property and check whether it is available for their dates.",
      engineering: "Booking availability validation protects the reservation workflow from unavailable date ranges.",
    },
    {
      label: "Booking",
      title: "Manage a reservation",
      description: "Guests create and manage bookings after choosing an available property.",
      engineering: "Authenticated routes connect guest actions to the booking lifecycle.",
    },
    {
      label: "Host tools",
      title: "Manage listings",
      description: "Hosts publish and manage properties while administrators oversee platform activity.",
      engineering: "Role-based access separates guest, host, and admin capabilities.",
    },
  ],
};

/* What I built at each node (all drawn from the BiteRush / TravelNest case studies). */
const DETAILS = {
  client: {
    title: "React client",
    items: [
      "Customer storefront, cart and order tracking",
      "Restaurant owner and admin panels",
      "Protected routes and responsive layouts in Tailwind CSS",
    ],
  },
  api: {
    title: "Express API",
    items: [
      "RESTful routes with JWT auth and role-based access",
      "Cart and order lifecycle workflows",
      "Booking and availability validation",
    ],
  },
  db: {
    title: "MongoDB",
    items: [
      "Models for users, listings, orders, bookings and inventory",
      "Data behind admin dashboards and analytics",
    ],
  },
  payments: {
    title: "Payments",
    items: ["Stripe and Razorpay integration for checkout in BiteRush"],
  },
  media: {
    title: "Cloudinary",
    items: ["Image uploads and optimized delivery for menus and listings"],
  },
};

/* Two layouts: wide for tablets and up, tall for phones. Same graph, different coordinates. */
const LAYOUTS = {
  wide: {
    viewBox: "0 0 640 360",
    nodes: {
      client: { x: 16, y: 150, w: 150, h: 84, sub: "Tailwind CSS" },
      api: { x: 234, y: 150, w: 164, h: 84, sub: "Node.js, JWT" },
      payments: { x: 470, y: 34, w: 154, h: 68, sub: "Stripe / Razorpay" },
      db: { x: 470, y: 158, w: 154, h: 68, sub: "Collections" },
      media: { x: 470, y: 282, w: 154, h: 68, sub: "Image storage" },
    },
    edges: {
      req: "M166 192 H234",
      db: "M398 192 H470",
      pay: "M398 172 H434 V68 H470",
      media: "M398 212 H434 V316 H470",
    },
  },
  tall: {
    viewBox: "0 0 360 440",
    nodes: {
      client: { x: 90, y: 8, w: 180, h: 72, sub: "Tailwind CSS" },
      api: { x: 90, y: 140, w: 180, h: 76, sub: "Node.js, JWT" },
      payments: { x: 4, y: 328, w: 112, h: 72, sub: "Stripe / Razorpay" },
      db: { x: 124, y: 328, w: 112, h: 72, sub: "Collections" },
      media: { x: 244, y: 328, w: 112, h: 72, sub: "Image storage" },
    },
    edges: {
      req: "M180 80 V140",
      db: "M180 216 V328",
      pay: "M138 216 V272 H60 V328",
      media: "M222 216 V272 H300 V328",
    },
  },
};

const TITLES = { client: "React client", api: "Express API", db: "MongoDB", payments: "Payments", media: "Cloudinary" };

/* The scripted request. Illustrative: it shows the shape of the flow, not literal routes. */
const STEPS = [
  { edge: "req", from: "client", to: "api", log: "POST /api/orders" },
  { node: "api", log: "verifyJWT ok, role: customer" },
  { edge: "db", from: "api", to: "db", log: "insert order document" },
  { edge: "pay", from: "api", to: "payments", log: "createPayment(order)" },
  { edge: "req", from: "api", to: "client", reverse: true, log: "201 Created { orderId }" },
];

const ease = (p) => (p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p));

function ArchitectureFlow({ replayToken = 0 }) {
  const isWide = useMediaQuery("(min-width: 640px)", true);
  const reduced = usePrefersReducedMotion();
  const layout = isWide ? LAYOUTS.wide : LAYOUTS.tall;

  const [selected, setSelected] = useState("api");
  const [activeNodes, setActiveNodes] = useState([]);
  const [litEdges, setLitEdges] = useState([]);
  const [log, setLog] = useState([]);
  const [running, setRunning] = useState(false);

  const pathRefs = useRef({});
  const packetRef = useRef(null);
  const runId = useRef(0);

  const movePacket = useCallback(
    (edge, reverse, ms, id) =>
      new Promise((resolve) => {
        const path = pathRefs.current[edge];
        const packet = packetRef.current;
        if (!path || !packet || ms === 0) return resolve();
        const len = path.getTotalLength();
        const t0 = performance.now();
        packet.style.opacity = "1";
        const tick = (now) => {
          if (runId.current !== id) return resolve();
          const p = Math.min(1, (now - t0) / ms);
          const d = len * (reverse ? 1 - ease(p) : ease(p));
          const pt = path.getPointAtLength(d);
          packet.setAttribute("cx", pt.x);
          packet.setAttribute("cy", pt.y);
          if (p < 1) requestAnimationFrame(tick);
          else {
            packet.style.opacity = "0";
            resolve();
          }
        };
        requestAnimationFrame(tick);
      }),
    []
  );

  const run = useCallback(async () => {
    const id = ++runId.current;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    setRunning(true);
    setLog([]);
    setActiveNodes([]);
    setLitEdges([]);
    for (const step of STEPS) {
      if (runId.current !== id) return;
      if (step.edge) {
        setLitEdges((e) => [...new Set([...e, step.edge])]);
        setActiveNodes([step.from]);
        await movePacket(step.edge, step.reverse, reduced ? 0 : 650, id);
        setActiveNodes([step.to]);
      } else {
        setActiveNodes([step.node]);
        await wait(reduced ? 150 : 550);
      }
      if (runId.current !== id) return;
      setLog((l) => [...l, step.log]);
      await wait(reduced ? 150 : 220);
    }
    if (runId.current === id) {
      setActiveNodes(["client"]);
      setRunning(false);
    }
  }, [movePacket, reduced]);

  // One orchestrated moment: play once shortly after load (skipped for reduced motion).
  useEffect(() => {
    if (reduced || replayToken > 0) return undefined;
    const t = setTimeout(run, 1500);
    const runs = runId;
    return () => {
      clearTimeout(t);
      runs.current++; // cancels any in-flight animation
    };
  }, [run, reduced]);

  // Replays triggered from the command palette.
  useEffect(() => {
    if (replayToken > 0) run();
  }, [replayToken, run]);

  const detail = DETAILS[selected];

  return (
    <div className="bg-surface">
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">How an order moves through the stack</p>
          <p className="text-xs text-muted">Illustrative request path. Select any part to see what I built.</p>
        </div>
        <button type="button" onClick={run} disabled={running} className="btn btn-ghost shrink-0 !px-3 !py-1.5 disabled:opacity-60">
          {running ? <FiPlay aria-hidden="true" /> : <FiRotateCcw aria-hidden="true" />}
          {running ? "Running" : "Replay"}
        </button>
      </div>

      <div className="relative px-2 pt-3 sm:px-4">
        {/* faint drafting grid behind the diagram only */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60 [background-image:linear-gradient(rgb(var(--line)/0.45)_1px,transparent_1px),linear-gradient(90deg,rgb(var(--line)/0.45)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_80%)]"
        />
        <svg
          viewBox={layout.viewBox}
          role="group"
          aria-label="Diagram: React client, Express API, MongoDB, payments and Cloudinary"
          className="relative mx-auto block w-full max-w-[40rem]"
        >
          {Object.entries(layout.edges).map(([name, d]) => (
            <path
              key={name}
              d={d}
              ref={(el) => (pathRefs.current[name] = el)}
              fill="none"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`transition-colors duration-300 ${litEdges.includes(name) ? "stroke-accent" : "stroke-line"}`}
            />
          ))}

          {Object.entries(layout.nodes).map(([id, n]) => {
            const on = activeNodes.includes(id);
            const sel = selected === id;
            return (
              <g
                key={id}
                role="button"
                tabIndex={0}
                aria-pressed={sel}
                aria-label={`${TITLES[id]}: ${DETAILS[id].items[0]}`}
                onClick={() => setSelected(id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelected(id);
                  }
                }}
                className="group cursor-pointer outline-none"
                style={{ filter: on ? "drop-shadow(0 0 10px rgb(var(--accent) / 0.5))" : "none", transition: "filter 0.3s" }}
              >
                <rect
                  x={n.x}
                  y={n.y}
                  width={n.w}
                  height={n.h}
                  rx="10"
                  className={`fill-surface transition-colors duration-300 group-focus-visible:stroke-accent ${
                    on || sel ? "stroke-accent" : "stroke-line group-hover:stroke-accent/60"
                  }`}
                  strokeWidth={on || sel ? 2 : 1.5}
                />
                <text x={n.x + n.w / 2} y={n.y + n.h / 2 - 3} textAnchor="middle" className="fill-ink text-[15px] font-semibold">
                  {TITLES[id]}
                </text>
                <text x={n.x + n.w / 2} y={n.y + n.h / 2 + 16} textAnchor="middle" className="fill-muted text-[12px]">
                  {n.sub}
                </text>
              </g>
            );
          })}

          <circle ref={packetRef} r="6" cx="0" cy="0" style={{ opacity: 0 }} className="fill-accent" />
        </svg>
      </div>

      <div className="grid gap-px border-t border-line bg-line sm:grid-cols-2">
        <div className="bg-surface p-4">
          <p className="text-sm font-medium">{detail.title}</p>
          <ul className="mt-2 space-y-1.5 text-sm text-muted">
            {detail.items.map((i) => (
              <li key={i} className="flex gap-2">
                <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
                {i}
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-surface p-4">
          <p className="text-sm font-medium">Request log</p>
          <ol role="log" aria-live="polite" className="mt-2 min-h-[6.5rem] space-y-1 font-mono text-[0.8125rem] text-muted">
            {log.length === 0 && <li className="text-muted/70">Press Replay to send a request.</li>}
            {log.map((line, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-accent" aria-hidden="true">$</span>
                <span className="break-all text-ink">{line}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

function ProjectWalkthrough({ slug }) {
  const [stepIndex, setStepIndex] = useState(0);
  const project = getProject(slug);
  const steps = WORKFLOWS[slug] ?? [];
  if (!project || steps.length === 0) return null;

  const step = steps[stepIndex];
  const screenshot = project.main[0];
  const host = project.webapp?.replace(/^https?:\/\//, "").replace(/\/$/, "");

  return (
    <div>
      <div className="grid grid-cols-2 gap-2 border-b border-line p-3 sm:grid-cols-4">
        {steps.map((item, index) => (
          <button
            key={item.label}
            type="button"
            onClick={() => setStepIndex(index)}
            aria-pressed={stepIndex === index}
            className={`min-w-0 rounded-lg border px-3 py-2 text-left transition-colors ${stepIndex === index ? "border-accent/50 bg-accent/10 text-ink" : "border-transparent text-muted hover:border-line hover:bg-bg hover:text-ink"}`}
          >
            <span className="block font-mono text-[0.6875rem] tracking-wider text-accent">{String(index + 1).padStart(2, "0")}</span>
            <span className="mt-0.5 block truncate text-sm font-medium">{item.label}</span>
          </button>
        ))}
      </div>

      <div className="grid gap-4 p-4 sm:p-5 md:grid-cols-[0.95fr_1.05fr] md:items-center md:gap-6">
        <div key={`${slug}-${stepIndex}`} className="fade-in min-w-0" aria-live="polite">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">{project.title} / Step {String(stepIndex + 1).padStart(2, "0")}</p>
          <h3 className="mt-2 font-display text-xl leading-tight sm:text-2xl">{step.title}</h3>
          <p className="mt-3 text-sm leading-relaxed text-muted">{step.description}</p>

          <div className="mt-4 rounded-lg border border-line bg-bg/70 p-3">
            <p className="font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-accent">Engineering detail</p>
            <p className="mt-1.5 text-sm leading-relaxed text-ink/90">{step.engineering}</p>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <Link to={`/projects/${project.slug}`} className="btn btn-primary !px-3 !py-2 text-xs">
              Case study <FiArrowRight aria-hidden="true" />
            </Link>
            <a href={project.webapp} target="_blank" rel="noopener noreferrer" className="btn btn-ghost !px-3 !py-2 text-xs">
              Live demo <FiExternalLink aria-hidden="true" />
            </a>
          </div>
        </div>

        <figure className="min-w-0 overflow-hidden rounded-xl border border-line bg-bg shadow-lg shadow-black/10">
          <div className="flex items-center gap-2 border-b border-line px-3 py-2">
            <span className="flex gap-1.5" aria-hidden="true">
              <i className="h-2 w-2 rounded-full bg-line" />
              <i className="h-2 w-2 rounded-full bg-line" />
              <i className="h-2 w-2 rounded-full bg-line" />
            </span>
            <span className="min-w-0 flex-1 truncate rounded bg-surface px-2 py-0.5 text-[0.6875rem] text-muted">{host}</span>
          </div>
          {screenshot ? (
            <img
              src={screenshot.src}
              alt={`${project.title} interface preview`}
              loading="lazy"
              decoding="async"
              className="block aspect-[16/11] w-full object-cover object-top sm:aspect-[16/10]"
            />
          ) : (
            <div className="flex aspect-[16/10] items-center justify-center text-sm text-muted">Project screenshot coming soon</div>
          )}
          <figcaption className="border-t border-line px-3 py-2 text-xs text-muted">Product interface preview · {project.title}</figcaption>
        </figure>
      </div>
    </div>
  );
}

export default function RequestFlow({ replayToken = 0 }) {
  const [view, setView] = useState("biterush");

  // The command palette's Replay action still opens and runs the architecture view.
  useEffect(() => {
    if (replayToken > 0) setView("architecture");
  }, [replayToken]);

  const views = [
    ["biterush", "BiteRush"],
    ["travelnest", "TravelNest"],
    ["architecture", "Stack map"],
  ];

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-sm">
      <div className="flex flex-col gap-3 border-b border-line px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
        <div className="min-w-0">
          <p className="text-sm font-medium">Interactive project walkthrough</p>
          <p className="text-xs text-muted">Choose a product or open the stack map.</p>
        </div>
        <div role="group" aria-label="Choose a walkthrough" className="grid grid-cols-3 gap-1 rounded-lg border border-line bg-bg p-1">
          {views.map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setView(id)}
              aria-pressed={view === id}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors sm:px-3 ${view === id ? "bg-accent text-accent-ink shadow-sm" : "text-muted hover:text-ink"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      {view === "architecture" ? <ArchitectureFlow replayToken={replayToken} /> : <ProjectWalkthrough key={view} slug={view} />}
    </div>
  );
}
