import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Package, Camera, Sparkles, ShoppingCart } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b">
        <div className="container mx-auto flex h-14 items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <Package className="h-5 w-5" />
            Moving Sale
          </Link>
          <Link href="/login">
            <Button>Get Started</Button>
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <section className="container mx-auto px-4 py-24 text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
            Sell your stuff with{" "}
            <span className="text-primary">AI-powered</span> listings
          </h1>
          <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto">
            Snap a photo of your room. Our AI identifies every item, suggests
            prices, and creates listings instantly. Share one link and start
            selling.
          </p>
          <div className="mt-10">
            <Link href="/login">
              <Button size="lg" className="text-lg px-8">
                Start Selling
              </Button>
            </Link>
          </div>
        </section>

        <section className="container mx-auto px-4 pb-24">
          <div className="grid gap-8 md:grid-cols-3 max-w-4xl mx-auto">
            {[
              {
                icon: Camera,
                title: "Upload a Photo",
                description:
                  "Take a photo of a room or group of items you want to sell.",
              },
              {
                icon: Sparkles,
                title: "AI Does the Work",
                description:
                  "Claude Vision identifies each item and suggests titles, descriptions, and prices.",
              },
              {
                icon: ShoppingCart,
                title: "Share & Sell",
                description:
                  "Share your personalized link. Buyers browse and pay with Stripe.",
              },
            ].map(({ icon: Icon, title, description }) => (
              <div key={title} className="text-center p-6">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                  <Icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold text-lg">{title}</h3>
                <p className="mt-2 text-muted-foreground">{description}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t py-6 text-center text-sm text-muted-foreground">
        Built with Next.js, Supabase, Claude AI & Stripe
      </footer>
    </div>
  );
}
