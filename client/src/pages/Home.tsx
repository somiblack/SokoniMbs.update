import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Zap, Phone, MessageSquare, Smartphone, Clock, AlertCircle, Loader2, Gift, TrendingUp } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

interface Offer {
  id: string;
  currency: string;
  amount: number;
  data?: string;
  minutes?: string;
  sms?: string;
  validity: string;
  badge?: string;
}

const hotOffers: Offer[] = [
  { id: "hot-1", currency: "KSH", amount: 55, data: "1.25GB", validity: "UP TO MIDNIGHT", badge: "HOT" },
  { id: "hot-2", currency: "KSH", amount: 250, data: "1.2GB", validity: "30 DAYS" },
  { id: "hot-3", currency: "KSH", amount: 49, data: "350MB", validity: "WEEKLY" },
  { id: "hot-4", currency: "KSH", amount: 19, data: "1GB", validity: "1 HOUR" },
  { id: "hot-5", currency: "KSH", amount: 20, data: "250MB", validity: "24 HOURS" },
  { id: "hot-6", currency: "KSH", amount: 99, data: "1GB", validity: "24 HOURS" },
  { id: "hot-7", currency: "KSH", amount: 300, data: "2.5GB", validity: "7 DAYS" },
];

const monthlyOffers: Offer[] = [
  { id: "monthly-1", currency: "KSH", amount: 250, data: "1.2GB", validity: "30 DAYS" },
  { id: "monthly-2", currency: "KSH", amount: 500, minutes: "300 MIN", validity: "30 DAYS" },
  { id: "monthly-3", currency: "KSH", amount: 1002, minutes: "800 MIN", validity: "30 DAYS" },
  { id: "monthly-4", currency: "KSH", amount: 1000, data: "8GB", minutes: "400 MIN", validity: "30 DAYS" },
  { id: "monthly-5", currency: "KSH", amount: 499, data: "2.5GB", validity: "30 DAYS" },
  { id: "monthly-6", currency: "KSH", amount: 1001, data: "10GB", validity: "30 DAYS" },
  { id: "monthly-7", currency: "KSH", amount: 700, data: "6GB", validity: "7 DAYS" },
];

const renewableOffers: Offer[] = [
  { id: "renewable-1", currency: "KSH", amount: 22, data: "1GB", validity: "1 HOUR" },
  { id: "renewable-2", currency: "KSH", amount: 52, data: "1.5GB", validity: "3 HOURS" },
  { id: "renewable-3", currency: "KSH", amount: 110, data: "2GB", validity: "24 HOURS" },
];

const minutesOffers: Offer[] = [
  { id: "minutes-1", currency: "KSH", amount: 23, minutes: "45 MIN", validity: "3 HOURS" },
  { id: "minutes-2", currency: "KSH", amount: 51, minutes: "50 MIN", validity: "TILL MIDNIGHT" },
  { id: "minutes-3", currency: "KSH", amount: 500, minutes: "300 MIN", validity: "30 DAYS" },
];

const smsOffers: Offer[] = [
  { id: "sms-1", currency: "KSH", amount: 5, sms: "20 SMS", validity: "24 HOURS" },
  { id: "sms-2", currency: "KSH", amount: 10, sms: "200 SMS", validity: "24 HOURS" },
  { id: "sms-3", currency: "KSH", amount: 21, sms: "100 SMS", validity: "7 DAYS" },
  { id: "sms-4", currency: "KSH", amount: 30, sms: "1000 SMS", validity: "7 DAYS" },
];

interface AirtimeOffer {
  id: string;
  amount: number;
  discount: number;
  discountedPrice: number;
}

const airtimeOffers: AirtimeOffer[] = [
  { id: "airtime-100", amount: 100, discount: 7, discountedPrice: 93 },
  { id: "airtime-500", amount: 500, discount: 7, discountedPrice: 465 },
  { id: "airtime-1000", amount: 1000, discount: 7, discountedPrice: 930 },
  { id: "airtime-5000", amount: 5000, discount: 7, discountedPrice: 4650 },
];

export default function Home() {
  const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null);
  const [selectedAirtimeOffer, setSelectedAirtimeOffer] = useState<AirtimeOffer | null>(null);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isForAnother, setIsForAnother] = useState(false);
  const [sellAmount, setSellAmount] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [airtimeDialogOpen, setAirtimeDialogOpen] = useState(false);
  const [sellDialogOpen, setSellDialogOpen] = useState(false);

  const stkPushMutation = trpc.mpesa.stkPush.useMutation();
  const buyAirtimeMutation = trpc.mpesa.buyAirtimeDiscount.useMutation();
  const sellAirtimeMutation = trpc.mpesa.sellAirtimeCashback.useMutation();

  const handleBuyClick = (offer: Offer, forAnother: boolean) => {
    setSelectedOffer(offer);
    setIsForAnother(forAnother);
    setPhoneNumber("");
    setDialogOpen(true);
  };

  const handleAirtimeBuyClick = (offer: AirtimeOffer) => {
    setSelectedAirtimeOffer(offer);
    setPhoneNumber("");
    setAirtimeDialogOpen(true);
  };

  const handleSellClick = () => {
    setPhoneNumber("");
    setSellAmount("");
    setSellDialogOpen(true);
  };

  const handlePurchase = async () => {
    if (!phoneNumber || !selectedOffer) {
      toast.error("Please enter a phone number");
      return;
    }

    try {
      await stkPushMutation.mutateAsync({
        phoneNumber,
        amount: selectedOffer.amount,
        offerId: selectedOffer.id,
      });
      toast.success("STK push sent! Check your phone");
      setDialogOpen(false);
      setPhoneNumber("");
    } catch (error) {
      toast.error("Failed to process payment");
    }
  };

  const handleAirtimePurchase = async () => {
    if (!phoneNumber || !selectedAirtimeOffer) {
      toast.error("Please enter a phone number");
      return;
    }

    try {
      await buyAirtimeMutation.mutateAsync({
        phoneNumber,
        amount: selectedAirtimeOffer.amount,
        airtimePhoneNumber: phoneNumber,
      });
      toast.success("Airtime purchase initiated!");
      setAirtimeDialogOpen(false);
      setPhoneNumber("");
    } catch (error) {
      toast.error("Failed to purchase airtime");
    }
  };

  const handleSellAirtime = async () => {
    if (!phoneNumber || !sellAmount) {
      toast.error("Please enter phone number and amount");
      return;
    }

    try {
      await sellAirtimeMutation.mutateAsync({
        phoneNumber,
        airtimeAmount: parseFloat(sellAmount),
      });
      toast.success("Airtime sale initiated! You'll receive 80% cashback");
      setSellDialogOpen(false);
      setPhoneNumber("");
      setSellAmount("");
    } catch (error) {
      toast.error("Failed to process airtime sale");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative py-16 md:py-24 overflow-hidden">
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" />
        </div>

        <div className="container relative z-10">
          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4 leading-tight">
              Stay Connected with Affordable Data & Minutes
            </h1>
            <p className="text-lg text-muted-foreground mb-8">
              SokoniMbs Ke brings you the best mobile offers in Kenya. Get instant data, minutes, and SMS at unbeatable prices.
            </p>
            <div className="flex gap-4">
              <Button
                size="lg"
                className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg active:scale-95"
                onClick={() => document.getElementById("offers")?.scrollIntoView({ behavior: "smooth" })}
              >
                <Gift className="mr-2 h-5 w-5" />
                Browse Offers
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-primary text-primary hover:bg-primary/10 font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg active:scale-95"
                onClick={() => document.getElementById("how-to")?.scrollIntoView({ behavior: "smooth" })}
              >
                <TrendingUp className="mr-2 h-5 w-5" />
                How It Works
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Offers Section */}
      <section id="offers" className="py-16 md:py-24 bg-muted/30">
        <div className="container">
          <Tabs defaultValue="hot" className="w-full">
            <TabsList className="grid w-full grid-cols-3 md:grid-cols-6 gap-2 mb-8 bg-background border border-border rounded-lg p-2">
              <TabsTrigger value="hot" className="flex items-center gap-2">
                <Zap className="w-4 h-4" />
                <span className="hidden sm:inline">Hot</span>
              </TabsTrigger>
              <TabsTrigger value="monthly" className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span className="hidden sm:inline">Monthly</span>
              </TabsTrigger>
              <TabsTrigger value="renewable" className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                <span className="hidden sm:inline">Renewable</span>
              </TabsTrigger>
              <TabsTrigger value="minutes" className="flex items-center gap-2">
                <Phone className="w-4 h-4" />
                <span className="hidden sm:inline">Minutes</span>
              </TabsTrigger>
              <TabsTrigger value="sms" className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4" />
                <span className="hidden sm:inline">SMS</span>
              </TabsTrigger>
              <TabsTrigger value="services" className="flex items-center gap-2">
                <Smartphone className="w-4 h-4" />
                <span className="hidden sm:inline">Services</span>
              </TabsTrigger>
            </TabsList>

            {/* Hot Offers Tab */}
            <TabsContent value="hot" className="space-y-6">
              <div className="flex items-center gap-2 mb-4">
                <Zap className="w-5 h-5 text-primary" />
                <h2 className="text-2xl font-bold text-foreground">Hot Offers</h2>
              </div>
              <p className="text-muted-foreground mb-6">Limited time deals with amazing value. Get more for less!</p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {hotOffers.map((offer) => (
                  <OfferCard key={offer.id} offer={offer} onBuy={handleBuyClick} />
                ))}
              </div>
            </TabsContent>

            {/* Monthly Offers Tab */}
            <TabsContent value="monthly" className="space-y-6">
              <div className="flex items-center gap-2 mb-4">
                <Clock className="w-5 h-5 text-primary" />
                <h2 className="text-2xl font-bold text-foreground">Monthly Offers</h2>
              </div>
              <p className="text-muted-foreground mb-6">Best value for long-term usage</p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {monthlyOffers.map((offer) => (
                  <OfferCard key={offer.id} offer={offer} onBuy={handleBuyClick} />
                ))}
              </div>
            </TabsContent>

            {/* Renewable Offers Tab */}
            <TabsContent value="renewable" className="space-y-6">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-5 h-5 text-primary" />
                <h2 className="text-2xl font-bold text-foreground">Renewable Offers</h2>
              </div>
              <p className="text-muted-foreground mb-6">Flexible plans you can renew anytime</p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {renewableOffers.map((offer) => (
                  <OfferCard key={offer.id} offer={offer} onBuy={handleBuyClick} />
                ))}
              </div>
            </TabsContent>

            {/* Minutes Offers Tab */}
            <TabsContent value="minutes" className="space-y-6">
              <div className="flex items-center gap-2 mb-4">
                <Phone className="w-5 h-5 text-primary" />
                <h2 className="text-2xl font-bold text-foreground">Minutes</h2>
              </div>
              <p className="text-muted-foreground mb-6">Talk more, spend less</p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {minutesOffers.map((offer) => (
                  <OfferCard key={offer.id} offer={offer} onBuy={handleBuyClick} />
                ))}
              </div>
            </TabsContent>

            {/* SMS Offers Tab */}
            <TabsContent value="sms" className="space-y-6">
              <div className="flex items-center gap-2 mb-4">
                <MessageSquare className="w-5 h-5 text-primary" />
                <h2 className="text-2xl font-bold text-foreground">SMS Offers</h2>
              </div>
              <p className="text-muted-foreground mb-6">Stay in touch with affordable SMS bundles</p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {smsOffers.map((offer) => (
                  <OfferCard key={offer.id} offer={offer} onBuy={handleBuyClick} />
                ))}
              </div>
            </TabsContent>

            {/* Services Tab */}
            <TabsContent value="services" className="space-y-6">
              <div className="flex items-center gap-2 mb-4">
                <Smartphone className="w-5 h-5 text-primary" />
                <h2 className="text-2xl font-bold text-foreground">Other Services</h2>
              </div>
              <p className="text-muted-foreground mb-6">Buy airtime at discount or sell for cashback</p>

              {/* Buy Airtime Section */}
              <div className="mb-12">
                <h3 className="text-xl font-bold text-foreground mb-4">Buy Airtime at 7% Discount</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {airtimeOffers.map((offer) => (
                    <Card key={offer.id} className="hover:shadow-lg transition-all duration-300">
                      <CardHeader>
                        <CardTitle className="text-primary">KSH {offer.amount}</CardTitle>
                        <CardDescription>Original Price</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="bg-green-50 p-3 rounded-lg">
                          <p className="text-sm text-muted-foreground">You Pay</p>
                          <p className="text-2xl font-bold text-primary">KSH {offer.discountedPrice}</p>
                          <p className="text-xs text-green-600 font-semibold">Save KSH {offer.amount - offer.discountedPrice}</p>
                        </div>
                    <Button
                      onClick={() => handleAirtimeBuyClick(offer)}
                      className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg active:scale-95"
                    >
                      Buy Airtime Now
                    </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Sell Airtime Section */}
              <div>
                <h3 className="text-xl font-bold text-foreground mb-4">Sell Airtime for 80% Cashback</h3>
                <Card className="max-w-md">
                  <CardHeader>
                    <CardTitle className="text-primary">Convert to Cash</CardTitle>
                    <CardDescription>Get 80% value of your airtime as instant cash</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <p className="text-sm text-muted-foreground">Example:</p>
                      <p className="text-sm font-semibold text-foreground">Sell KSH 1000 airtime → Get KSH 800 cash</p>
                    </div>
                    <Button
                      onClick={handleSellClick}
                      className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg active:scale-95"
                    >
                      Sell Airtime
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* How to Purchase Section */}
      <section id="how-to" className="py-16 md:py-24 bg-background">
        <div className="container">
          <h2 className="text-3xl font-bold text-foreground mb-12 text-center">How to Purchase</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            {[
              {
                step: 1,
                title: "Choose Your Offer",
                description: "Browse our categories and select the perfect data, minutes, or SMS bundle for your needs.",
              },
              {
                step: 2,
                title: "Click Buy Button",
                description: "Enter your phone number or buy for another number. Our system will guide you through the process.",
              },
              {
                step: 3,
                title: "Pay via M-Pesa",
                description: "Complete payment to till number 4288958 and enjoy instant activation.",
              },
            ].map((item) => (
              <Card key={item.step} className="text-center">
                <CardHeader>
                  <div className="flex justify-center mb-4">
                    <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-lg">
                      {item.step}
                    </div>
                  </div>
                  <CardTitle className="text-foreground">{item.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{item.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Manual Purchase */}
          <Card className="bg-muted/50 border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-foreground">
                <AlertCircle className="w-5 h-5 text-primary" />
                Manual Purchase Option
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-foreground font-semibold">You can also purchase directly via M-Pesa by following these steps:</p>
              <ol className="list-decimal list-inside space-y-2 text-muted-foreground">
                <li>Go to Lipa na M-Pesa</li>
                <li>Enter Till Number: <span className="font-bold text-foreground">4288958</span></li>
                <li>Enter the exact offer amount</li>
                <li>Complete the transaction</li>
              </ol>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Support Section */}
      <section className="py-16 md:py-24 bg-muted/30">
        <div className="container text-center">
          <h2 className="text-3xl font-bold text-foreground mb-8">Need Help?</h2>
          <p className="text-lg text-muted-foreground mb-8">Have questions or facing any issues? Contact our support team:</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-md mx-auto">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-foreground">
                  <Phone className="w-5 h-5 text-primary" />
                  Call or WhatsApp
                </CardTitle>
              </CardHeader>
              <CardContent>
                <a href="tel:0704166953" className="text-primary font-semibold hover:underline">
                  0704 166 953
                </a>
              </CardContent>
            </Card>
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-foreground">
                  <Phone className="w-5 h-5 text-primary" />
                  Landline
                </CardTitle>
              </CardHeader>
              <CardContent>
                <a href="tel:0112223307" className="text-primary font-semibold hover:underline">
                  011 222 3307
                </a>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Purchase Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-foreground">
              Purchase {selectedOffer?.currency} {selectedOffer?.amount}
            </DialogTitle>
            <DialogDescription>Enter your phone number to proceed with payment</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="phone" className="text-foreground">
                Phone Number
              </Label>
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
              disabled={stkPushMutation.isPending || !phoneNumber}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg active:scale-95 disabled:hover:scale-100 disabled:hover:shadow-none"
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

      {/* Airtime Purchase Dialog */}
      <Dialog open={airtimeDialogOpen} onOpenChange={setAirtimeDialogOpen}>
        <DialogContent className="sm:max-w-md bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-foreground">
              Buy Airtime - KSH {selectedAirtimeOffer?.amount}
            </DialogTitle>
            <DialogDescription>
              You'll pay KSH {selectedAirtimeOffer?.discountedPrice} (Save KSH {selectedAirtimeOffer ? selectedAirtimeOffer.amount - selectedAirtimeOffer.discountedPrice : 0})
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="airtime-phone" className="text-foreground">
                Phone Number
              </Label>
              <Input
                id="airtime-phone"
                placeholder="07XXXXXXXX"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="mt-2 bg-input border-border text-foreground"
              />
            </div>
            <Button
              onClick={handleAirtimePurchase}
              disabled={buyAirtimeMutation.isPending || !phoneNumber}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg active:scale-95 disabled:hover:scale-100 disabled:hover:shadow-none"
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

      {/* Sell Airtime Dialog */}
      <Dialog open={sellDialogOpen} onOpenChange={setSellDialogOpen}>
        <DialogContent className="sm:max-w-md bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-foreground">Sell Your Airtime</DialogTitle>
            <DialogDescription>Get 80% cashback on your airtime value</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="sell-phone" className="text-foreground">
                Phone Number
              </Label>
              <Input
                id="sell-phone"
                placeholder="07XXXXXXXX"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="mt-2 bg-input border-border text-foreground"
              />
            </div>
            <div>
              <Label htmlFor="sell-amount" className="text-foreground">
                Airtime Amount (KSH)
              </Label>
              <Input
                id="sell-amount"
                type="number"
                placeholder="e.g., 1000"
                value={sellAmount}
                onChange={(e) => setSellAmount(e.target.value)}
                className="mt-2 bg-input border-border text-foreground"
              />
              {sellAmount && (
                <p className="text-sm text-primary font-semibold mt-2">
                  You'll receive: KSH {Math.round(parseFloat(sellAmount) * 0.8)}
                </p>
              )}
            </div>
            <Button
              onClick={handleSellAirtime}
              disabled={sellAirtimeMutation.isPending || !phoneNumber || !sellAmount}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg active:scale-95 disabled:hover:scale-100 disabled:hover:shadow-none"
            >
              {sellAirtimeMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                "Sell Airtime"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function OfferCard({ offer, onBuy }: { offer: Offer; onBuy: (offer: Offer, forAnother: boolean) => void }) {
  return (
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
          <Button
            onClick={() => onBuy(offer, false)}
            className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg active:scale-95"
          >
            Buy
          </Button>
          <Button
            onClick={() => onBuy(offer, true)}
            variant="outline"
            className="flex-1 border-primary text-primary hover:bg-primary/10 font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg active:scale-95"
          >
            For Another
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
