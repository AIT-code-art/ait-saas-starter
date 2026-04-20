export function SiteFooter() {
  return (
    <footer className="border-t bg-background/60">
      <div className="container flex flex-col items-center justify-between gap-4 py-10 text-sm text-muted-foreground md:flex-row">
        <p>
          © {new Date().getFullYear()} AIT Tasks. Built with Next.js, Supabase
          and Stripe.
        </p>
        <div className="flex items-center gap-4">
          <a href="/privacy" className="hover:text-foreground">
            Privacy
          </a>
          <a href="/terms" className="hover:text-foreground">
            Terms
          </a>
          <a
            href="https://github.com/AIT-code-art"
            target="_blank"
            rel="noreferrer"
            className="hover:text-foreground"
          >
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
