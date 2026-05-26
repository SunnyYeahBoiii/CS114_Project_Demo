export default function MainLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[640px] flex-col border-x border-border bg-background shadow-2xl">
      <header className="sticky top-0 z-50 flex h-16 w-full items-center justify-between border-b border-border/80 bg-surface/95 px-sm text-primary">
        <button
          aria-label="Menu"
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-primary transition-colors hover:bg-surface-container-low active:scale-95"
        >
          <span className="material-symbols-outlined text-2xl">menu</span>
        </button>
        <div className="select-none text-center">
          <h1 className="font-page-title text-[26px] font-bold leading-none text-primary">
            FruitCheck AI
          </h1>
          <p className="mt-1 font-caption text-[11px] font-medium leading-none text-text-secondary">
            Kiểm tra tươi hỏng
          </p>
        </div>
        <button
          aria-label="Account"
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-primary transition-colors hover:bg-surface-container-low active:scale-95"
        >
          <span className="material-symbols-outlined text-2xl">
            account_circle
          </span>
        </button>
      </header>

      <main className="flex w-full flex-grow flex-col">{children}</main>
    </div>
  );
}
