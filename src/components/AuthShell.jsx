import Image from "next/image";
import { IMAGES } from "@/lib/constants";
import { Card, CardContent } from "@/components/ui/card";

export function GoogleButton({ onClick, loading }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className="flex h-11 w-full cursor-pointer items-center justify-center gap-3 rounded-full border border-border bg-card font-bold hover:bg-muted disabled:opacity-50"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.2-2.1 3.7-5.1 3.7-8.8z"/>
        <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-5.9-2.1-6.8-5l-3.9 3C3.3 21.3 7.3 24 12 24z"/>
        <path fill="#FBBC05" d="M5.2 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.7.4-2.4l-3.9-3C.5 8.2 0 10 0 12s.5 3.8 1.3 5.4l3.9-3z"/>
        <path fill="#EA4335" d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.3 0 3.3 2.7 1.3 6.6l3.9 3c.9-2.8 3.6-4.9 6.8-4.9z"/>
      </svg>
      Continue with Google
    </button>
  );
}

export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="mx-auto grid max-w-5xl items-stretch gap-0 px-4 py-12 lg:grid-cols-2">
      <div className="relative hidden overflow-hidden rounded-l-3xl lg:block">
        <Image src={IMAGES.hero} alt="Fresh pizza" fill sizes="50vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#7f1d1d]/85 to-transparent" />
        <p className="font-display absolute bottom-6 left-6 right-6 text-3xl font-black text-white">
          Hot &amp; fresh, straight from local ovens 🍕
        </p>
      </div>
      <Card className="rounded-3xl lg:rounded-l-none">
        <CardContent className="p-7 sm:p-9">
          <h1 className="font-display text-4xl font-black">{title}</h1>
          <p className="mt-2 text-muted-foreground">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </CardContent>
      </Card>
    </div>
  );
}
