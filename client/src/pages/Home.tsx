import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Zap, Phone, MessageSquare, Smartphone, Clock, AlertCircle, Loader2, Gift, TrendingUp } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

/**
 * Design Philosophy: Warm Organic Community-Focused Design
 * - Color Palette: Safaricom Green (#00B050), Warm Rust (#C1440E), Sage (#A8B8A8), Cream (#FFFAF5)
 * - Typography: Sora (headings/body), Crimson Text (premium labels)
 * - Layout: Organic curves, flowing asymmetric grid, ample whitespace
 * - Interactions: Gentle hover effects, natural animations, warm color transitions
 */

interface Offer {
  id: string;
  amount: number;
  currency: string;
  data?: string;
  minutes?: string;
  sms?: string;
  validity: string;
  category: "hot" | "monthly" | "renewable" | "minutes" | "sms";
  badge?: string;
}

const offers: Offer[] = [
  // HOT OFFERS
  { id: "hot-1", amount: 55, currency: "KSH", data: "1.25GB", validity: "UP TO MIDNIGHT", category: "hot", badge: "HOT" },
  { id: "hot-2", amount: 250, currency: "KSH", data: "1.2GB", validity: "30 DAYS", category: "hot" },
  { id: "hot-3", amount: 49, currency: "KSH", data: "350MB", validity: "WEEKLY", category: "hot" },
  { id: "hot-4", amount: 19, currency: "KSH", data: "1GB", validity: "1 HOUR", category: "hot" },
  { id: "hot-5", amount: 20, currency: "KSH", data: "250MB", validity: "24 HOURS", category: "hot" },
  { id: "hot-6", amount: 99, currency: "KSH", data: "1GB", validity: "24 HOURS", category: "hot" },
  { id: "hot-7", amount: 300, currency: "KSH", data: "2.5GB", validity: "7 DAYS", category: "hot" },

  // MONTHLY OFFERS
  { id: "monthly-1", amount: 250, currency: "KSH", data: "1.2GB", validity: "30 DAYS", category: "monthly" },
  { id: "monthly-2", amount: 500, currency: "KSH", minutes: "300 MIN", validity: "30 DAYS", category: "monthly" },
  { id: "monthly-3", amount: 1002, currency: "KSH", minutes: "800 MIN", validity: "30 DAYS", category: "monthly" },
  { id: "monthly-4", amount: 1000, currency: "KSH", data: "8GB", minutes: "400 MIN", validity: "30 DAYS", category: "monthly" },
  { id: "monthly-5", amount: 499, currency: "KSH", data: "2.5GB", validity: "30 DAYS", category: "monthly" },
  { id: "monthly-6", amount: 1001, currency: "KSH", data: "10GB", validity: "30 DAYS", category: "monthly" },
  { id: "monthly-7", amount: 700, currency: "KSH", data: "6GB", validity: "7 DAYS", category: "monthly" },

  // RENEWABLE OFFERS
  { id: "renewable-1", amount: 22, currency: "KSH", data: "1GB", validity: "1 HOUR", category: "renewable" },
  { id: "renewable-2", amount: 52, currency: "KSH", data: "1.5GB", validity: "3 HOURS", category: "renewable" },
  { id: "renewable-3", amount: 110, currency: "KSH", data: "2GB", validity: "24 HOURS", category: "renewable" },

  // MINUTES
  { id: "minutes-1", amount: 23, currency: "KSH", minutes: "45 MIN", validity: "3 HOURS", category: "minutes" },
  { id: "minutes-2", amount: 51, currency: "KSH", minutes: "50 MIN", validity: "TILL MIDNIGHT", category: "minutes" },
  { id: "minutes-3", amount: 500, currency: "KSH", minutes: "300 MIN", validity: "1 MONTH", category: "minutes" },

  // SMS OFFERS
  { id: "sms-1", amount: 5, currency: "KSH", sms: "20 SMS", validity: "24 HOURS", category: "sms" },
  { id: "sms-2", amount: 10, currency: "KSH", sms: "200 SMS", validity: "24 HOURS", category: "sms" },
  { id: "sms-3", amount: 21, currency: "KSH", sms: "100 SMS", validity: "7 DAYS", category: "sms" },
  { id: "sms-4", amount: 30, currency: "KSH", sms: "1000 SMS", validity: "7 DAYS", category: "sms" },
];

export default function Home() {
  const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isAnotherNumber, setIsAnotherNumber] = useState(false);
  const [anotherNumber, setAnotherNumber] = useState("");

  // Airtime trading states
  const [buyAirtimeAmount, setBuyAirtimeAmount] = useState("");
  const [buyAirtimePhone, setBuyAirtimePhone] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [sellAirtimeAmount, setSellAirtimeAmount] = useState("");
  const [sellerPhone, setSellerPhone] = useState("");

  // STK Push mutation
  const stkPushMutation = trpc.mpesa.stkPush.useMutation({
    onSuccess: (data: any) => {
      toast.success("STK push sent! Check your phone for the M-Pesa prompt.");
      setSelectedOffer(null);
      setPhoneNumber("");
      setAnotherNumber("");
    },
    onError: (error: any) => {
      toast.error(`Error: ${error.message || "Failed to send STK push"}`);
    },
  });

  // Buy airtime mutation
  const buyAirtimeMutation = trpc.mpesa.buyAirtimeDiscount.useMutation({
    onSuccess: (data: any) => {
      toast.success(
        `Great! You save KSH ${data.savings}. STK push sent for KSH ${data.discountedAmount}`
      );
      setBuyAirtimeAmount("");
      setBuyAirtimePhone("");
      setBuyerPhone("");
    },
    onError: (error: any) => {
      toast.error(`Error: ${error.message || "Failed to buy airtime"}`);
    },
  });

  // Sell airtime mutation
  const sellAirtimeMutation = trpc.mpesa.sellAirtimeCashback.useMutation({
    onSuccess: (data: any) => {
      toast.success(
        `Airtime sale initiated! You'll receive KSH ${data.cashbackAmount} as cashback.`
      );
      setSellAirtimeAmount("");
      setSellerPhone("");
    },
    onError: (error: any) => {
      toast.error(`Error: ${error.message || "Failed to sell airtime"}`);
    },
  });

  const handleBuy = (offer: Offer, forAnother: boolean = false) => {
    setSelectedOffer(offer);
    setIsAnotherNumber(forAnother);
    setPhoneNumber("");
    setAnotherNumber("");
  };

  const handlePurchase = () => {
    const finalNumber = isAnotherNumber ? anotherNumber : phoneNumber;
    if (!finalNumber) {
      toast.error("Please enter a phone number");
      return;
    }
    if (selectedOffer) {
      stkPushMutation.mutate({
        phoneNumber: finalNumber,
        amount: selectedOffer.amount,
        offerId: selectedOffer.id,
      });
    }
  };

  const handleBuyAirtime = () => {
    if (!buyerPhone || !buyAirtimeAmount || !buyAirtimePhone) {
      toast.error("Please fill in all fields");
      return;
    }
    buyAirtimeMutation.mutate({
      phoneNumber: buyerPhone,
      amount: parseFloat(buyAirtimeAmount),
      airtimePhoneNumber: buyAirtimePhone,
    });
  };

  const handleSellAirtime = () => {
    if (!sellerPhone || !sellAirtimeAmount) {
      toast.error("Please fill in all fields");
      return;
    }
    sellAirtimeMutation.mutate({
      phoneNumber: sellerPhone,
      airtimeAmount: parseFloat(sellAirtimeAmount),
    });
  };

  const OfferCard = ({ offer }: { offer: Offer }) => (
    <Card className="group relative overflow-hidden transition-all duration-300 hover:shadow-lg hover:scale-105 bg-card border-border">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-2xl font-bold text-primary">
              {offer.currency} {offer.amount}
            </CardTitle>
            {offer.badge && (
              <span className="inline-block mt-2 px-3 py-1 bg-primary text-primary-foreground text-xs font-bold rounded-full">
                {offer.badge}
              </span>
            )}
          </div>
        </div>
        <CardDescription className="text-sm text-muted-foreground mt-2">
          Valid: {offer.validity}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="space-y-2">
          {offer.data && (
            <div className="flex items-center gap-2 text-sm">
              <Smartphone className="w-4 h-4 text-primary" />
              <span className="font-semibold text-foreground">{offer.data}</span>
            </div>
          )}
          {offer.minutes && (
            <div className="flex items-center gap-2 text-sm">
              <Phone className="w-4 h-4 text-primary" />
              <span className="font-semibold text-foreground">{offer.minutes}</span>
            </div>
          )}
          {offer.sms && (
            <div className="flex items-center gap-2 text-sm">
              <MessageSquare className="w-4 h-4 text-primary" />
              <span className="font-semibold text-foreground">{offer.sms}</span>
            </div>
          )}
        </div>

        <div className="flex gap-2 pt-2">
          <Dialog open={selectedOffer?.id === offer.id && !isAnotherNumber} onOpenChange={(open) => !open && setSelectedOffer(null)}>
            <DialogTrigger asChild>
              <Button
                onClick={() => handleBuy(offer, false)}
                className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold transition-all duration-200"
              >
                Buy
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md bg-card border-border">
              <DialogHeader>
                <DialogTitle className="text-foreground">Purchase {offer.currency} {offer.amount}</DialogTitle>
                <DialogDescription>Enter your phone number to proceed</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="phone" className="text-foreground">Phone Number</Label>
                  <Input
                    id="phone"
                    placeholder="07XXXXXXXX"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="mt-2 bg-input border-border text-foreground"
                  />
                </div>
                <Button
                  onClick={handlePurchase}
                  disabled={stkPushMutation.isPending}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
                >
                  {stkPushMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    "Proceed to M-Pesa"
                  )}
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={selectedOffer?.id === offer.id && isAnotherNumber} onOpenChange={(open) => !open && setSelectedOffer(null)}>
            <DialogTrigger asChild>
              <Button
                onClick={() => handleBuy(offer, true)}
                variant="outline"
                className="flex-1 border-primary text-primary hover:bg-primary/10 font-semibold transition-all duration-200"
              >
                For Another
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md bg-card border-border">
              <DialogHeader>
                <DialogTitle className="text-foreground">Buy for Another Number</DialogTitle>
                <DialogDescription>Enter the recipient's phone number</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="another-phone" className="text-foreground">Recipient Phone Number</Label>
                  <Input
                    id="another-phone"
                    placeholder="07XXXXXXXX"
                    value={anotherNumber}
                    onChange={(e) => setAnotherNumber(e.target.value)}
                    className="mt-2 bg-input border-border text-foreground"
                  />
                </div>
                <Button
                  onClick={handlePurchase}
                  disabled={stkPushMutation.isPending}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
                >
                  {stkPushMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    "Proceed to M-Pesa"
                  )}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardContent>
    </Card>
  );

  const CategorySection = ({ title, description, offers: categoryOffers, icon: Icon }: { title: string; description: string; offers: Offer[]; icon: React.ReactNode }) => (
    <section className="py-12 md:py-16">
      <div className="container">
        <div className="flex items-start gap-4 mb-8">
          <div className="text-primary text-4xl">{Icon}</div>
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-2">{title}</h2>
            <p className="text-muted-foreground text-lg">{description}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
          {categoryOffers.map((offer) => (
            <OfferCard key={offer.id} offer={offer} />
          ))}
        </div>
      </div>
    </section>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-32">
        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage: "url('/hero-bg.jpg')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/60 to-background" />

        <div className="container relative z-10">
          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-4 leading-tight">
              Stay Connected with Affordable Data & Minutes
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8">
              SokoniMbs Ke brings you the best mobile offers in Kenya. Get instant data, minutes, and SMS at unbeatable prices.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-base">
                Browse Offers
              </Button>
              <Button size="lg" variant="outline" className="border-primary text-primary hover:bg-primary/10 font-semibold text-base">
                How It Works
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Tabs for Categories */}
      <section className="py-8 md:py-12 bg-card/50 border-b border-border">
        <div className="container">
          <Tabs defaultValue="hot" className="w-full">
            <TabsList className="grid w-full grid-cols-6 lg:grid-cols-6 bg-muted/50 border border-border rounded-lg p-1">
              <TabsTrigger value="hot" className="text-xs md:text-sm font-semibold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <Zap className="w-4 h-4 mr-1" />
                <span className="hidden sm:inline">Hot</span>
              </TabsTrigger>
              <TabsTrigger value="monthly" className="text-xs md:text-sm font-semibold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <Clock className="w-4 h-4 mr-1" />
                <span className="hidden sm:inline">Monthly</span>
              </TabsTrigger>
              <TabsTrigger value="renewable" className="text-xs md:text-sm font-semibold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <Smartphone className="w-4 h-4 mr-1" />
                <span className="hidden sm:inline">Renewable</span>
              </TabsTrigger>
              <TabsTrigger value="minutes" className="text-xs md:text-sm font-semibold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <Phone className="w-4 h-4 mr-1" />
                <span className="hidden sm:inline">Minutes</span>
              </TabsTrigger>
              <TabsTrigger value="sms" className="text-xs md:text-sm font-semibold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <MessageSquare className="w-4 h-4 mr-1" />
                <span className="hidden sm:inline">SMS</span>
              </TabsTrigger>
              <TabsTrigger value="services" className="text-xs md:text-sm font-semibold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <Gift className="w-4 h-4 mr-1" />
                <span className="hidden sm:inline">Services</span>
              </TabsTrigger>
            </TabsList>

            {/* Hot Offers */}
            <TabsContent value="hot" className="mt-8">
              <CategorySection
                title="Hot Offers"
                description="Limited time deals with amazing value. Get more for less!"
                offers={offers.filter((o) => o.category === "hot")}
                icon={<Zap className="w-8 h-8" />}
              />
            </TabsContent>

            {/* Monthly Offers */}
            <TabsContent value="monthly" className="mt-8">
              <CategorySection
                title="Monthly Offers"
                description="Perfect for heavy users. Enjoy 30 days of unlimited connectivity."
                offers={offers.filter((o) => o.category === "monthly")}
                icon={<Clock className="w-8 h-8" />}
              />
            </TabsContent>

            {/* Renewable Offers */}
            <TabsContent value="renewable" className="mt-8">
              <CategorySection
                title="Renewable Offers"
                description="Flexible data plans that you can renew anytime."
                offers={offers.filter((o) => o.category === "renewable")}
                icon={<Smartphone className="w-8 h-8" />}
              />
            </TabsContent>

            {/* Minutes */}
            <TabsContent value="minutes" className="mt-8">
              <CategorySection
                title="Call Minutes"
                description="Stay in touch with affordable call bundles."
                offers={offers.filter((o) => o.category === "minutes")}
                icon={<Phone className="w-8 h-8" />}
              />
            </TabsContent>

            {/* SMS */}
            <TabsContent value="sms" className="mt-8">
              <CategorySection
                title="SMS Offers"
                description="Send messages affordably with our SMS bundles."
                offers={offers.filter((o) => o.category === "sms")}
                icon={<MessageSquare className="w-8 h-8" />}
              />
            </TabsContent>

            {/* Other Services - Airtime Trading */}
            <TabsContent value="services" className="mt-8">
              <section className="py-12 md:py-16">
                <div className="container">
                  <div className="flex items-start gap-4 mb-8">
                    <div className="text-primary text-4xl"><Gift className="w-8 h-8" /></div>
                    <div>
                      <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-2">Other Services</h2>
                      <p className="text-muted-foreground text-lg">Buy airtime at a discount or sell your airtime for instant cashback</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Buy Airtime at Discount */}
                    <Card className="group relative overflow-hidden transition-all duration-300 hover:shadow-lg bg-card border-border">
                      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="text-2xl font-bold text-primary flex items-center gap-2">
                              <TrendingUp className="w-6 h-6" />
                              Buy Airtime
                            </CardTitle>
                            <span className="inline-block mt-2 px-3 py-1 bg-primary text-primary-foreground text-xs font-bold rounded-full">
                              7% DISCOUNT
                            </span>
                          </div>
                        </div>
                        <CardDescription className="text-sm text-muted-foreground mt-2">
                          Purchase airtime at a reduced price
                        </CardDescription>
                      </CardHeader>

                      <CardContent className="space-y-4">
                        <div className="bg-primary/10 p-4 rounded-lg">
                          <p className="text-sm text-muted-foreground mb-2">How it works:</p>
                          <ul className="text-sm text-foreground space-y-1 list-disc list-inside">
                            <li>Enter the amount you want to pay</li>
                            <li>Get 7% discount on airtime value</li>
                            <li>Airtime sent instantly to your number</li>
                          </ul>
                        </div>

                        <Dialog>
                          <DialogTrigger asChild>
                            <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold">
                              Buy Airtime Now
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="sm:max-w-md bg-card border-border">
                            <DialogHeader>
                              <DialogTitle className="text-foreground">Buy Airtime at 7% Discount</DialogTitle>
                              <DialogDescription>Enter your details to get discounted airtime</DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div>
                                <Label htmlFor="buyer-phone" className="text-foreground">Your Phone Number</Label>
                                <Input
                                  id="buyer-phone"
                                  placeholder="07XXXXXXXX"
                                  value={buyerPhone}
                                  onChange={(e) => setBuyerPhone(e.target.value)}
                                  className="mt-2 bg-input border-border text-foreground"
                                />
                              </div>
                              <div>
                                <Label htmlFor="airtime-amount" className="text-foreground">Amount to Pay (KSH)</Label>
                                <Input
                                  id="airtime-amount"
                                  type="number"
                                  placeholder="e.g., 1000"
                                  value={buyAirtimeAmount}
                                  onChange={(e) => setBuyAirtimeAmount(e.target.value)}
                                  className="mt-2 bg-input border-border text-foreground"
                                />
                                {buyAirtimeAmount && (
                                  <p className="text-xs text-primary mt-2">
                                    You get: KSH {Math.round(parseFloat(buyAirtimeAmount) * 1.075).toLocaleString()} airtime
                                  </p>
                                )}
                              </div>
                              <div>
                                <Label htmlFor="airtime-phone" className="text-foreground">Airtime Recipient Number</Label>
                                <Input
                                  id="airtime-phone"
                                  placeholder="07XXXXXXXX"
                                  value={buyAirtimePhone}
                                  onChange={(e) => setBuyAirtimePhone(e.target.value)}
                                  className="mt-2 bg-input border-border text-foreground"
                                />
                              </div>
                              <Button
                                onClick={handleBuyAirtime}
                                disabled={buyAirtimeMutation.isPending}
                                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
                              >
                                {buyAirtimeMutation.isPending ? (
                                  <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Processing...
                                  </>
                                ) : (
                                  "Proceed to M-Pesa"
                                )}
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </CardContent>
                    </Card>

                    {/* Sell Airtime for Cashback */}
                    <Card className="group relative overflow-hidden transition-all duration-300 hover:shadow-lg bg-card border-border">
                      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="text-2xl font-bold text-primary flex items-center gap-2">
                              <TrendingUp className="w-6 h-6" />
                              Sell Airtime
                            </CardTitle>
                            <span className="inline-block mt-2 px-3 py-1 bg-primary text-primary-foreground text-xs font-bold rounded-full">
                              80% CASHBACK
                            </span>
                          </div>
                        </div>
                        <CardDescription className="text-sm text-muted-foreground mt-2">
                          Convert your airtime to cash instantly
                        </CardDescription>
                      </CardHeader>

                      <CardContent className="space-y-4">
                        <div className="bg-primary/10 p-4 rounded-lg">
                          <p className="text-sm text-muted-foreground mb-2">How it works:</p>
                          <ul className="text-sm text-foreground space-y-1 list-disc list-inside">
                            <li>Enter your airtime amount</li>
                            <li>Get 80% of the value as M-Pesa</li>
                            <li>Funds sent to your account instantly</li>
                          </ul>
                        </div>

                        <Dialog>
                          <DialogTrigger asChild>
                            <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold">
                              Sell Airtime Now
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="sm:max-w-md bg-card border-border">
                            <DialogHeader>
                              <DialogTitle className="text-foreground">Sell Airtime for 80% Cashback</DialogTitle>
                              <DialogDescription>Convert your airtime to cash</DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div>
                                <Label htmlFor="seller-phone" className="text-foreground">Your Phone Number</Label>
                                <Input
                                  id="seller-phone"
                                  placeholder="07XXXXXXXX"
                                  value={sellerPhone}
                                  onChange={(e) => setSellerPhone(e.target.value)}
                                  className="mt-2 bg-input border-border text-foreground"
                                />
                              </div>
                              <div>
                                <Label htmlFor="sell-amount" className="text-foreground">Airtime Amount (KSH)</Label>
                                <Input
                                  id="sell-amount"
                                  type="number"
                                  placeholder="e.g., 1000"
                                  value={sellAirtimeAmount}
                                  onChange={(e) => setSellAirtimeAmount(e.target.value)}
                                  className="mt-2 bg-input border-border text-foreground"
                                />
                                {sellAirtimeAmount && (
                                  <p className="text-xs text-primary mt-2">
                                    You receive: KSH {Math.round(parseFloat(sellAirtimeAmount) * 0.8).toLocaleString()}
                                  </p>
                                )}
                              </div>
                              <Button
                                onClick={handleSellAirtime}
                                disabled={sellAirtimeMutation.isPending}
                                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
                              >
                                {sellAirtimeMutation.isPending ? (
                                  <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Processing...
                                  </>
                                ) : (
                                  "Get Cashback"
                                )}
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </section>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* How to Purchase Section */}
      <section className="py-16 md:py-20 bg-background">
        <div className="container">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-12 text-center">How to Purchase</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary">1</span>
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">Choose Your Offer</h3>
              <p className="text-muted-foreground">
                Browse our categories and select the perfect data, minutes, or SMS bundle for your needs.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary">2</span>
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">Click Buy Button</h3>
              <p className="text-muted-foreground">
                Enter your phone number or buy for another number. Our system will guide you through the process.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary">3</span>
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">Pay via M-Pesa</h3>
              <p className="text-muted-foreground">
                Complete payment to till number <span className="font-bold">4288958</span> and enjoy instant activation.
              </p>
            </div>
          </div>

          {/* Manual Purchase Info */}
          <div className="mt-12 p-6 bg-card border border-border rounded-xl flex gap-4">
            <AlertCircle className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-bold text-foreground mb-2">Manual Purchase Option</h3>
              <p className="text-muted-foreground mb-3">
                You can also purchase directly via M-Pesa by following these steps:
              </p>
              <ol className="list-decimal list-inside space-y-1 text-muted-foreground text-sm">
                <li>Go to Lipa na M-Pesa</li>
                <li>Enter Till Number: <span className="font-bold text-foreground">4288958</span></li>
                <li>Enter the exact offer amount</li>
                <li>Complete the transaction</li>
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-16 md:py-20 bg-card border-t border-border">
        <div className="container">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-8 text-center">Need Help?</h2>

          <div className="max-w-md mx-auto bg-background border border-border rounded-xl p-8 text-center">
            <p className="text-muted-foreground mb-6">
              Have questions or facing any issues? Contact our support team:
            </p>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Call or WhatsApp</p>
                <a href="tel:0704166953" className="text-lg font-bold text-primary hover:underline">
                  0704 166 953
                </a>
              </div>
              <div className="border-t border-border pt-3">
                <p className="text-sm text-muted-foreground mb-1">Landline</p>
                <a href="tel:0112223307" className="text-lg font-bold text-primary hover:underline">
                  011 222 3307
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground/5 border-t border-border py-8">
        <div className="container text-center text-muted-foreground text-sm">
          <p>&copy; 2024 SokoniMbs Ke. All rights reserved. | Affordable Mobile Data & Services</p>
        </div>
      </footer>
    </div>
  );
}
