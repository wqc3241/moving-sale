import { CheckCircle, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function CheckoutSuccessPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4">
      <Card className="w-full max-w-md">
        <CardContent className="flex flex-col items-center text-center py-12">
          <div className="rounded-full bg-green-100 p-4 mb-6">
            <CheckCircle className="h-12 w-12 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold">Purchase Successful!</h1>
          <p className="text-muted-foreground mt-2">
            Thank you for your purchase. The seller will be notified and will
            reach out to arrange pickup or delivery.
          </p>
          <p className="text-sm text-muted-foreground mt-4">
            A confirmation email has been sent to your email address.
          </p>
          <Link href="/" className="mt-8">
            <Button variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Home
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
