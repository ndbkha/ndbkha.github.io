"use client";
import { useEffect, useState, useLayoutEffect, useRef } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import {
  ArrowDown,
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Globe,
  Menu,
  X,
  Download,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { logoClip } from "./letter-outline";
import { jobs, stack, work } from "./data";
const Scene = dynamic(() => import("./Scene"), {
  ssr: false,
  loading: () => <div className="loading">Loading sculpture…</div>,
});
const forms = ["Flow knot", "Continuum", "Ripple"];
function Clock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const clock = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Ho_Chi_Minh",
      timeStyle: "medium",
    });
    const update = () => setTime(clock.format(new Date()));
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="clock flex items-center gap-3">
      <Globe size={17} />
      HCMC, VN &nbsp; {time}
    </span>
  );
}
export default function Page() {
  const [shape, setShape] = useState(0);
  const [project, setProject] = useState(0);
  const [expanded, setExpanded] = useState(true);
  const [section, setSection] = useState("hero");
  const [open, setOpen] = useState(false);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const motion = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = motion ? new Lenis({ anchors: true }) : null;
    const tick = (time: number) => lenis?.raf(time * 1000);
    lenis?.on("scroll", ScrollTrigger.update);
    if (lenis) gsap.ticker.add(tick);
    const context = gsap.context(() => {
      for (const id of ["hero", "work", "contact"]) {
        const area = document.getElementById(id)!;
        ScrollTrigger.create({
          trigger: area,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => {
            if (self.isActive) setSection(id);
          },
        });
      }
      if (motion)
        gsap.utils.toArray<HTMLElement>(".reveal").forEach((el) =>
          gsap.from(el, {
            y: 18,
            duration: 0.45,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 95%", once: true },
          }),
        );
      if (motion)
        gsap.fromTo(
          ".portrait img",
          { yPercent: -5 },
          {
            yPercent: 5,
            ease: "none",
            scrollTrigger: {
              trigger: ".portrait",
              scrub: true,
              start: "top bottom",
              end: "bottom top",
            },
          },
        );
    });
    const cursor = document.querySelector<HTMLElement>(".cursor")!;
    const track = (event: PointerEvent) => {
      cursor.style.transform =
        "translate3d(" + event.clientX + "px," + event.clientY + "px,0)";
      cursor.classList.toggle(
        "active",
        !!(event.target as Element).closest("a,button"),
      );
    };
    window.addEventListener("pointermove", track);
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", close);
    return () => {
      window.removeEventListener("pointermove", track);
      window.removeEventListener("keydown", close);
      context.revert();
      lenis?.destroy();
      gsap.ticker.remove(tick);
    };
  }, []);
  useEffect(() => {
    ScrollTrigger.refresh();
  }, [project, expanded]);
  const stage = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const slot = document.querySelector(
      "#" + section + " .slot",
    ) as HTMLElement;
    const place = () => {
      const box = slot.getBoundingClientRect();
      Object.assign(stage.current!.style, {
        top: box.top + scrollY + "px",
        left: box.left + "px",
        width: box.width + "px",
        height: box.height + "px",
      });
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(slot);
    observer.observe(document.body);
    window.addEventListener("resize", place);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", place);
    };
  }, [section]);
  return (
    <main>
      <div className="cursor" aria-hidden="true" />
      <div ref={stage} className="renderer">
        <Scene
          form={
            section === "work" ? project + 3 : section === "contact" ? 7 : shape
          }
        />
      </div>
      <section id="hero">
        <header className="flex items-center justify-between">
          <a className="logo" href="#hero" aria-label="Bao Kha home">
            <span className="letter" style={{ clipPath: logoClip }} />
          </a>
          <nav className={open ? "open" : ""}>
            {["Work", "About", "Experience", "Recognition"].map((name) => (
              <a
                key={name}
                onClick={() => setOpen(false)}
                href={"#" + name.toLowerCase()}
              >
                {name}
              </a>
            ))}
          </nav>
          <a className="talk" href="#contact" onClick={() => setOpen(false)}>
            Let's talk <ArrowUpRight size={19} />
          </a>
          <button
            className="menu"
            aria-label="Navigation"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </header>
        <div className="intro">
          <div className="label role">
            <i /> Data Engineer
          </div>
          <h1>
            BAO
            <br />
            KHA<span>.</span>
          </h1>
          <p>
            I build real-time data systems
            <br />
            and <em>interactive experiences.</em>
          </p>
        </div>
        <div
          className="slot"
          aria-hidden="true"
          style={{
            backgroundImage:
              section === "hero" ? undefined : `url(/form-${shape}.webp)`,
          }}
        />
        <div className="rail flex items-center justify-between">
          <a className="explore flex items-center gap-4" href="#work">
            <span className="circle">
              <ArrowDown size={20} />
            </span>
            Explore work
          </a>
          <Clock />
          <div className="controls flex items-center gap-2">
            <span className="label" aria-live="polite">
              0{shape + 1} / 03 &nbsp; {forms[shape]}
            </span>
            <button
              className="circle"
              aria-label="Previous sculpture"
              onClick={() => setShape((shape + 2) % 3)}
            >
              <ArrowLeft size={18} />
            </button>
            <button
              className="circle"
              aria-label="Next sculpture"
              onClick={() => setShape((shape + 1) % 3)}
            >
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </section>
      <section
        id="about"
        className="blockSection grid md:grid-cols-2 items-center gap-12"
      >
        <div className="portrait">
          <Image
            src="/kha.jpeg"
            alt="Bao Kha overlooking the hills"
            fill
            sizes="(max-width:760px) 90vw, 40vw"
          />
        </div>
        <div className="reveal">
          <div className="label">About / Nguyen Doan Bao Kha</div>
          <h2>
            Behind
            <br />
            the <em>data.</em>
          </h2>
          <p>
            I'm Kha, a data engineer in Ho Chi Minh City. I work on ETL
            pipelines at FPT Software and study computer science at HCMUT,
            graduating in 2027.
          </p>
          <p>
            I'm drawn to systems that respond in real time, from tracking a
            moving scooter to making a water puppet follow your hand. In 2025, I
            spent a summer volunteering with AIESEC in Indonesia.
          </p>
          <a className="talk" href="/Bao-Kha-CV.pdf" download>
            Download CV <Download size={18} />
          </a>
        </div>
      </section>
      <section id="work" className="blockSection">
        <h2 className="reveal">
          Selected <em>work.</em>
        </h2>
        <div
          className="slot"
          aria-hidden="true"
          style={{
            backgroundImage:
              section === "work" ? undefined : `url(/form-${project + 3}.webp)`,
          }}
        />
        <div className="projects">
          {work.map((item, i) => (
            <article key={item.title}>
              <button
                onClick={() => {
                  setExpanded(project !== i || !expanded);
                  setProject(i);
                }}
                aria-expanded={project === i && expanded}
                aria-controls={`project-${i}`}
              >
                <small>0{i + 1}</small>
                {item.title}
                <ArrowRight />
              </button>
              <div
                id={`project-${i}`}
                className="details"
                hidden={project !== i || !expanded}
              >
                <div className="label">{item.category}</div>
                <p>{item.body}</p>
                <small>{item.stack}</small>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section id="experience" className="blockSection">
        <h2 className="reveal">
          Experience<span>.</span>
        </h2>
        {jobs.map(([date, org, title, detail]) => (
          <div key={org} className="line reveal">
            <small>{date}</small>
            <h3>{org}</h3>
            <div>
              <b>{title}</b>
              <p>{detail}</p>
            </div>
          </div>
        ))}
        <h2 id="recognition" className="reveal">
          Recognition<span>.</span>
        </h2>
        <div className="awards">
          <figure className="reveal">
            <div className="award-title">
              <strong>Top 5</strong>
              <h3>Sinh Viên Thế Hệ Mới</h3>
            </div>
            <a
              className="award-image"
              href="/thuy-dinh-roi-so-2026.jpg"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Image
                src="/thuy-dinh-roi-so-2026.jpg"
                alt="Thủy Đình Rối Số poster featuring Bao Kha and his four teammates"
                width={2000}
                height={2000}
                sizes="(min-width: 960px) 32vw, 90vw"
              />
            </a>
            <figcaption>
              <div className="label">
                Thủy Đình Rối Số · Online finalist · 2026
              </div>
              <p>
                One of five finalists from 400+ student projects nationwide. In
                two months, our water puppetry game drew nearly 300 plays,
                reached 600+ people and earned over 20,000 views on our social
                page.
              </p>
              <a
                className="talk"
                href="/thuy-dinh-roi-so-2026.jpg"
                target="_blank"
                rel="noopener noreferrer"
              >
                View full poster <ArrowUpRight size={18} />
              </a>
            </figcaption>
          </figure>
          <figure className="reveal">
            <div className="award-title">
              <strong>2nd</strong>
              <h3>Bách Khoa Innovation</h3>
            </div>
            <a
              className="award-image"
              href="/ever-ride-bki-2026.webp"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Image
                src="/ever-ride-bki-2026.webp"
                alt="Five EVER RIDE teammates holding their award behind the electric scooter at the Bách Khoa Innovation Grand Final"
                width={2304}
                height={1296}
                sizes="(min-width: 960px) 56vw, 90vw"
              />
            </a>
            <figcaption>
              <div className="label">
                EVER RIDE · Grand Final ·{" "}
                <time dateTime="2026-09-12">12 Sep 2026</time>
              </div>
              <p>
                Our team took second place in the startup category for a shared
                electric scooter system. I built the gateway that receives live
                data from each scooter and sends it on for validation and
                storage.
              </p>
              <a
                className="talk"
                href="/ever-ride-bki-2026.webp"
                target="_blank"
                rel="noopener noreferrer"
              >
                View team photo <ArrowUpRight size={18} />
              </a>
            </figcaption>
          </figure>
        </div>
        <h2 className="reveal">
          Tech <em>stack.</em>
        </h2>
        {stack.map(([group, tools]) => (
          <div className="line reveal" key={group}>
            <small>{group}</small>
            <h3 className="md:col-span-2">{tools}</h3>
          </div>
        ))}
      </section>
      <footer id="contact" className="blockSection">
        <h2>
          Let's build
          <br />
          something
          <br />
          <em>meaningful.</em>
        </h2>
        <div
          className="slot"
          aria-hidden="true"
          style={{
            backgroundImage:
              section === "contact" ? undefined : `url(/form-${7}.webp)`,
          }}
        />
        <div className="links flex flex-wrap gap-6">
          <a href="mailto:baokhanguyendoan@gmail.com">
            baokhanguyendoan@gmail.com <ArrowUpRight />
          </a>
          <a href="tel:+84818580911">0818 580 911</a>
          <a href="https://github.com/ndbkha">
            GitHub <ArrowUpRight />
          </a>
          <a href="#hero">
            Back to top <ArrowUp />
          </a>
        </div>
      </footer>
    </main>
  );
}
