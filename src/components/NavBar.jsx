import { useEffect, useMemo, useRef, useState } from "react";
import { resolveMediaUrl } from "../utils/mediaUrl";

function ChevronIcon({ isOpen }) {
  return (
    <svg
      viewBox="0 0 12 12"
      aria-hidden="true"
      className={`h-3 w-3 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M2.5 4.5L6 8L9.5 4.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function HamburgerIcon({ isOpen }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`h-5 w-5 transition-transform duration-200 ${isOpen ? "rotate-90" : ""}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M4 7H20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M4 12H20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M4 17H20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

const ACTIVE_BUTTON_STYLES = {
  perfil: "bg-linear-to-r from-[#ebfcc8] to-[#9bb586] text-slate-950 shadow-sm",
  explora: "bg-linear-to-r from-[#ffbdbd] to-[#ffa78f] text-slate-950 shadow-sm",
  rutas: "bg-linear-to-r from-[#f5d9ff] to-[#b598e2] text-slate-950 shadow-sm",
  about: "bg-linear-to-r from-[#a4cccc] to-[#62a7a7] text-slate-950 shadow-sm",
  admin: "bg-linear-to-r from-[#dbeafe] to-[#93c5fd] text-slate-950 shadow-sm",
};

function NavButton({ label, isActive, onClick, trailing = null, tone = "about" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
        isActive
          ? ACTIVE_BUTTON_STYLES[tone]
          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
      }`}
    >
      <span>{label}</span>
      {trailing}
    </button>
  );
}

function DropdownMenu({ label, items, isOpen, onToggle, onClose, isActive, align = "left", tone = "about" }) {
  const wrapperRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handlePointerDown = (event) => {
      if (!wrapperRef.current?.contains(event.target)) {
        onClose();
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  return (
    <div ref={wrapperRef} className="relative">
      <NavButton
        label={label}
        isActive={isActive || isOpen}
        onClick={onToggle}
        tone={tone}
        trailing={<ChevronIcon isOpen={isOpen} />}
      />

      {isOpen ? (
        <div
          className={`absolute top-[calc(100%+0.75rem)] min-w-55 rounded-[22px] border border-slate-200 bg-white/96 p-2 shadow-[0_18px_48px_rgba(15,23,42,0.16)] backdrop-blur-xl ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                item.onClick();
                onClose();
              }}
              className="flex w-full items-center rounded-2xl bg-linear-to-r from-white to-[#f8fbf1] px-3 py-3 text-left transition hover:brightness-[0.99]"
            >
              <span className="block text-sm font-semibold text-slate-900">{item.label}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function getUsuarioNavbarData(usuario) {
  if (!usuario) {
    return {
      isLoggedIn: false,
      displayName: "",
      handle: "",
      avatarUrl: "",
      initials: "H",
    };
  }

  const nombre = usuario?.nombre?.trim?.() || "";
  const apellido = usuario?.apellido?.trim?.() || "";
  const username = usuario?.username?.trim?.() || "";
  const displayName = [nombre, apellido].filter(Boolean).join(" ") || username || "Mi perfil";
  const handle = username ? `@${username}` : "Perfil";
  const avatarUrl = resolveMediaUrl(
    usuario?.perfil?.fotoPerfilUrl ||
    usuario?.fotoPerfilUrl ||
    usuario?.perfil?.foto ||
    usuario?.perfil?.fotoPerfil ||
    usuario?.perfil?.avatar ||
    usuario?.foto ||
    usuario?.fotoPerfil ||
    usuario?.avatar ||
    ""
  );
  const initialsSource = displayName || username || "H";
  const initials = initialsSource
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((chunk) => chunk[0]?.toUpperCase() || "")
    .join("");

  return {
    isLoggedIn: true,
    displayName,
    handle,
    avatarUrl,
    initials: initials || "H",
  };
}

function parseStoredUser() {
  try {
    return JSON.parse(globalThis.localStorage?.getItem("usuarioActual") || "null");
  } catch {
    return null;
  }
}

function getStoredAuthRole() {
  return globalThis.localStorage?.getItem("authRole") || "";
}

function BrandMark({ className = "" }) {
  return (
    <span className={`brand-heri flex h-11 items-center justify-center self-center text-[2rem] leading-none text-slate-900 ${className}`}>
      HERI
    </span>
  );
}

export default function NavBar({
  currentPath,
  onNavigate,
  query = "",
  onQueryChange,
  routeName = "",
  usuario,
}) {
  const [openMenu, setOpenMenu] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isInicio = currentPath === "/inicio";
  const isExploraRoute = currentPath.startsWith("/explora");
  const isAdminRoute = currentPath.startsWith("/admin");
  const authRole = getStoredAuthRole();
  const isAdmin = authRole === "admin";
  const userData = getUsuarioNavbarData(usuario ?? parseStoredUser());
  const showProfileBlock = userData.isLoggedIn;
  const activeSection = openMenu ?? (currentPath === "/perfil"
    ? "perfil"
    : currentPath === "/rutas"
      ? "rutas"
      : isAdminRoute
        ? "admin"
      : isExploraRoute
        ? "explora"
      : currentPath === "/about" || currentPath === "/contacto"
        ? "about"
      : isInicio
        ? "explora"
        : null);

  const exploreItems = useMemo(
    () => [
      {
        label: "Ciudades",
        onClick: () => onNavigate("/explora/ciudades"),
      },
      {
        label: "Busqueda por tags",
        onClick: () => onNavigate("/explora/tags"),
      },
      {
        label: "Mas populares",
        onClick: () => onNavigate("/explora/mas-populares"),
      },
    ],
    [onNavigate]
  );

  const aboutItems = useMemo(
    () => [
      {
        label: "Sobre HeriApp",
        onClick: () => onNavigate("/about"),
      },
      {
        label: "Contacto",
        onClick: () => onNavigate("/contacto"),
      },
    ],
    [onNavigate]
  );

  const handleNavigate = (target) => {
    setOpenMenu(null);
    setMobileMenuOpen(false);
    onNavigate(target);
  };

  return (
    <header className="absolute inset-x-0 top-0 z-60 px-3 pt-3 sm:px-5">
      {/* Barra principal: marca, búsqueda contextual y navegación superior */}
      <div className="mx-auto flex max-w-400 items-center gap-3 rounded-[28px] border border-[#d9efc2] bg-linear-to-r from-[#ebfcc8]/95 to-white/96 px-4 py-3 shadow-[0_18px_60px_rgba(15,23,42,0.14)] backdrop-blur-xl">
        {showProfileBlock ? (
          <button
            type="button"
            onClick={() => handleNavigate("/perfil")}
            className="hidden min-w-0 shrink-0 items-center gap-3 rounded-full bg-linear-to-r from-white to-[#f5f9ef] px-2.5 py-2 pr-4 text-left transition hover:brightness-[0.99] md:flex"
          >
            {userData.avatarUrl ? (
              <img
                src={userData.avatarUrl}
                alt={userData.displayName}
                className="h-11 w-11 rounded-full object-cover ring-2 ring-white"
              />
            ) : (
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-900 text-sm font-black text-white ring-2 ring-white">
                {userData.initials}
              </div>
            )}

            <div className="min-w-0">
              <p className="truncate text-sm font-black text-slate-900">{userData.displayName}</p>
              <p className="truncate text-xs font-medium text-slate-500">{userData.handle}</p>
            </div>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => handleNavigate("/inicio")}
            className="hidden shrink-0 items-center self-center transition hover:opacity-90 md:flex"
          >
            <BrandMark />
          </button>
        )}

        <button
          type="button"
          onClick={() => handleNavigate("/inicio")}
          className="flex shrink-0 items-center self-center transition hover:opacity-90 md:hidden"
        >
          <BrandMark className="h-9 text-[1.7rem]" />
        </button>

        <div className="hidden min-w-0 flex-1 items-center gap-3 xl:flex">
          {isInicio ? (
            <label className="flex min-w-60 flex-1 items-center gap-2 rounded-full bg-slate-100 px-4 py-2.5 text-sm text-slate-500">
              <span aria-hidden="true" className="text-xs font-semibold tracking-[0.18em] text-slate-400 uppercase">
                Buscar
              </span>
              <input
                id="navbar-search-input"
                type="text"
                value={query}
                onChange={(e) => onQueryChange?.(e.target.value)}
                placeholder="Buscar obra, autor o ciudad"
                className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
              />
            </label>
          ) : (
            <div className="flex-1 text-sm text-slate-500">{routeName || "Explora HERI"}</div>
          )}
        </div>

        <nav className="ml-auto hidden items-center gap-2 md:flex">
          <NavButton label="Mi perfil" tone="perfil" isActive={activeSection === "perfil"} onClick={() => {
            setOpenMenu(null);
            onNavigate("/perfil");
          }} />

          {isAdmin ? (
            <NavButton label="Administracion" tone="admin" isActive={activeSection === "admin"} onClick={() => {
              setOpenMenu(null);
              onNavigate("/admin/obras");
            }} />
          ) : null}

          <DropdownMenu
            label="Explora"
            tone="explora"
            items={exploreItems}
            isOpen={openMenu === "explora"}
            onToggle={() => setOpenMenu((value) => (value === "explora" ? null : "explora"))}
            onClose={() => setOpenMenu(null)}
            isActive={activeSection === "explora"}
          />

          <NavButton label="Rutas" tone="rutas" isActive={activeSection === "rutas"} onClick={() => {
            setOpenMenu(null);
            onNavigate("/rutas");
          }} />

          <DropdownMenu
            label="About"
            tone="about"
            items={aboutItems}
            isOpen={openMenu === "about"}
            onToggle={() => setOpenMenu((value) => (value === "about" ? null : "about"))}
            onClose={() => setOpenMenu(null)}
            isActive={activeSection === "about"}
            align="right"
          />
        </nav>

        {showProfileBlock ? (
          <button
            type="button"
            onClick={() => handleNavigate("/inicio")}
            className="hidden shrink-0 items-center self-center transition hover:opacity-90 md:flex"
          >
            <BrandMark />
          </button>
        ) : null}

        <button
          type="button"
          onClick={() => setMobileMenuOpen((value) => !value)}
          className="ml-auto flex h-11 w-11 items-center justify-center rounded-full bg-linear-to-r from-[#ebfcc8] to-white text-slate-900 shadow-sm transition hover:brightness-[0.99] md:hidden"
          aria-expanded={mobileMenuOpen}
          aria-label="Abrir menu"
        >
          <HamburgerIcon isOpen={mobileMenuOpen} />
        </button>
      </div>

      {mobileMenuOpen ? (
        <>
          {/* Menú móvil desplegable: concentra accesos que en escritorio viven en la barra */}
          <div className="mx-auto mt-3 max-w-400 rounded-[28px] border border-slate-200 bg-white/96 p-3 shadow-[0_18px_48px_rgba(15,23,42,0.18)] backdrop-blur-xl md:hidden">
          {isInicio ? (
            <label className="mb-3 flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2.5 text-sm text-slate-500">
              <span aria-hidden="true" className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                Buscar
              </span>
              <input
                type="text"
                value={query}
                onChange={(e) => onQueryChange?.(e.target.value)}
                placeholder="Buscar obra, autor o ciudad"
                className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
              />
            </label>
          ) : null}

          <div className="grid gap-2">
            <button type="button" onClick={() => handleNavigate("/perfil")} className="rounded-2xl bg-linear-to-r from-[#ebfcc8] to-[#f5f9ef] px-4 py-3 text-left text-sm font-semibold text-slate-900">
              Mi perfil
            </button>
            {isAdmin ? (
              <button type="button" onClick={() => handleNavigate("/admin/obras")} className="rounded-2xl bg-linear-to-r from-[#dbeafe] to-[#93c5fd] px-4 py-3 text-left text-sm font-semibold text-slate-900">
                Administracion
              </button>
            ) : null}
            <button type="button" onClick={() => handleNavigate("/explora/ciudades")} className="rounded-2xl bg-linear-to-r from-[#ffbdbd] to-[#ffa78f] px-4 py-3 text-left text-sm font-semibold text-slate-950">
              Explora: Ciudades
            </button>
            <button type="button" onClick={() => handleNavigate("/explora/tags")} className="rounded-2xl bg-linear-to-r from-[#a4cccc] to-[#62a7a7] px-4 py-3 text-left text-sm font-semibold text-slate-950">
              Explora: Tags
            </button>
            <button type="button" onClick={() => handleNavigate("/explora/mas-populares")} className="rounded-2xl bg-linear-to-r from-[#ffdf94] to-[#f3c86b] px-4 py-3 text-left text-sm font-semibold text-slate-950">
              Explora: Mas populares
            </button>
            <button type="button" onClick={() => handleNavigate("/rutas")} className="rounded-2xl bg-linear-to-r from-[#f5d9ff] to-[#b598e2] px-4 py-3 text-left text-sm font-semibold text-slate-950">
              Rutas
            </button>
            <button type="button" onClick={() => handleNavigate("/about")} className="rounded-2xl bg-linear-to-r from-[#a4cccc] to-[#62a7a7] px-4 py-3 text-left text-sm font-semibold text-slate-950">
              Sobre HERI
            </button>
            <button type="button" onClick={() => handleNavigate("/contacto")} className="rounded-2xl bg-linear-to-r from-[#ebfcc8] to-[#9bb586] px-4 py-3 text-left text-sm font-semibold text-slate-950">
              Contacto
            </button>
          </div>
          </div>
        </>
      ) : null}
    </header>
  );
}
