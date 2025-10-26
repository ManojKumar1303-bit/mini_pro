import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/hooks/useAuth";
import { useUI } from "@/hooks/useUI";
import { Room, addBooking, getRooms } from "@/lib/storage";
import { Search, Star, MapPin, Users, Calendar, Eye } from "lucide-react";

export default function Index() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { openAuth } = useUI();
  const [checkIn, setCheckIn] = useState<string>("");
  const [checkOut, setCheckOut] = useState<string>("");
  const [guests, setGuests] = useState<number>(2);
  const [selected, setSelected] = useState<Room | null>(null);
  const [bookedId, setBookedId] = useState<string | null>(null);
  const [step, setStep] = useState<"details" | "payment" | "confirm">("details");
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [payError, setPayError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [priceRange, setPriceRange] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("price");

  useEffect(() => {
    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);
    setCheckIn(today.toISOString().slice(0, 10));
    setCheckOut(tomorrow.toISOString().slice(0, 10));
  }, []);

  const rooms = useMemo(() => getRooms(), []);
  
  const filtered = useMemo(() => {
    let filteredRooms = rooms.filter((r) => r.capacity >= guests);
    
    // Search filter
    if (searchQuery) {
      filteredRooms = filteredRooms.filter(room => 
        room.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        room.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        room.amenities.some(amenity => amenity.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }
    
    // Price range filter
    if (priceRange !== "all") {
      const [min, max] = priceRange.split("-").map(Number);
      filteredRooms = filteredRooms.filter(room => {
        if (max) {
          return room.price >= min && room.price <= max;
        } else {
          return room.price >= min;
        }
      });
    }
    
    // Sort
    filteredRooms.sort((a, b) => {
      switch (sortBy) {
        case "price-low":
          return a.price - b.price;
        case "price-high":
          return b.price - a.price;
        case "capacity":
          return b.capacity - a.capacity;
        case "name":
          return a.name.localeCompare(b.name);
        default:
          return a.price - b.price;
      }
    });
    
    return filteredRooms;
  }, [rooms, guests, searchQuery, priceRange, sortBy]);

  function onBook(room: Room) {
    if (!user) return openAuth();
    setSelected(room);
    setBookedId(null);
    setStep("details");
    setPayError(null);
  }

  function submitPayment(e: React.FormEvent) {
    e.preventDefault();
    setPayError(null);
    const cleanNum = cardNumber.replace(/\s|-/g, "");
    if (!cardName.trim() || cleanNum.length < 12 || !/^(0[1-9]|1[0-2])\/[0-9]{2}$/.test(expiry) || cvv.length < 3) {
      setPayError("Please enter valid payment details");
      return;
    }
    if (!user || !selected) return;
    const res = addBooking({ userId: user.id, roomId: selected.id, checkIn, checkOut, guests });
    setBookedId(res.booking.id);
    setStep("confirm");
  }

  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/15 via-transparent to-transparent border">
        <div className="grid md:grid-cols-2">
          <div className="p-8 lg:p-12">
            <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">Stay by the sea, in style</h1>
            <p className="mt-3 text-muted-foreground max-w-prose">AzureStay offers beautifully curated rooms and suites with ocean views, modern comforts, and seamless local-first booking.</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="grid gap-1">
                <Label>Check-in</Label>
                <Input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} />
              </div>
              <div className="grid gap-1">
                <Label>Check-out</Label>
                <Input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} />
              </div>
              <div className="grid gap-1">
                <Label>Guests</Label>
                <Input type="number" min={1} max={6} value={guests} onChange={(e) => setGuests(parseInt(e.target.value || "1"))} />
              </div>
            </div>
            <div className="mt-4 text-xs text-muted-foreground">Results filtered by capacity. Sign in to book instantly.</div>
            <div className="mt-1 text-xs text-muted-foreground">Admin: admin@hotel.dev / admin123 · Client: guest01@hotel.dev / guest123</div>
          </div>
          <div className="hidden md:block relative">
            <img
              src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=1600&auto=format&fit=crop"
              alt="AzureStay"
              className="h-full w-full object-cover"
              loading="eager"
            />
          </div>
        </div>
      </section>

      <section>
        <div className="flex items-end justify-between mb-6">
          <h2 className="text-2xl font-bold">Available rooms</h2>
          {bookedId && <span className="text-sm text-primary">Booking confirmed · #{bookedId}</span>}
        </div>

        {/* Filters */}
        <div className="grid gap-4 md:grid-cols-4 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search rooms..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={priceRange} onValueChange={setPriceRange}>
            <SelectTrigger>
              <SelectValue placeholder="Price range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All prices</SelectItem>
              <SelectItem value="0-150">$0 - $150</SelectItem>
              <SelectItem value="150-250">$150 - $250</SelectItem>
              <SelectItem value="250-350">$250 - $350</SelectItem>
              <SelectItem value="350">$350+</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger>
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="price-low">Price: Low to High</SelectItem>
              <SelectItem value="price-high">Price: High to Low</SelectItem>
              <SelectItem value="capacity">Capacity</SelectItem>
              <SelectItem value="name">Name</SelectItem>
            </SelectContent>
          </Select>
          <div className="text-sm text-muted-foreground flex items-center">
            {filtered.length} room{filtered.length !== 1 ? 's' : ''} found
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((room) => (
            <Card key={room.id} className="overflow-hidden hover:shadow-lg transition-all duration-200 group">
              <div className="relative">
                <img src={room.image} alt={room.name} className="h-48 w-full object-cover group-hover:scale-105 transition-transform duration-200" />
                <div className="absolute top-3 right-3">
                  <Badge variant="secondary" className="bg-white/90 backdrop-blur-sm">
                    <Star className="h-3 w-3 mr-1 fill-yellow-400 text-yellow-400" />
                    4.8
                  </Badge>
                </div>
                <Button 
                  size="sm" 
                  variant="secondary" 
                  className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm hover:bg-white"
                  onClick={() => navigate(`/room/${room.id}`)}
                >
                  <Eye className="h-3 w-3 mr-1" />
                  View
                </Button>
              </div>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="truncate">{room.name}</span>
                  <span className="text-base font-semibold">${room.price}/night</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground line-clamp-2">{room.description}</p>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    <span>{room.capacity} guests</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    <span>AzureStay</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1">
                  {room.amenities.slice(0, 3).map((a) => (
                    <Badge key={a} variant="secondary" className="text-xs">{a}</Badge>
                  ))}
                  {room.amenities.length > 3 && (
                    <Badge variant="secondary" className="text-xs">+{room.amenities.length - 3}</Badge>
                  )}
                </div>
              </CardContent>
              <CardFooter className="flex items-center justify-between">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => navigate(`/room/${room.id}`)}
                >
                  <Eye className="h-3 w-3 mr-1" />
                  Details
                </Button>
                <Button onClick={() => onBook(room)}>
                  <Calendar className="h-3 w-3 mr-1" />
                  Book Now
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        {filtered.length === 0 && (
          <Card>
            <CardContent className="text-center py-12">
              <Search className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No rooms found</h3>
              <p className="text-muted-foreground mb-4">Try adjusting your search criteria</p>
              <Button variant="outline" onClick={() => {
                setSearchQuery("");
                setPriceRange("all");
                setSortBy("price");
              }}>
                Clear Filters
              </Button>
            </CardContent>
          </Card>
        )}
      </section>

      <Dialog open={!!selected} onOpenChange={(o) => { if (!o) { setSelected(null); setStep("details"); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{step === "details" ? "Booking details" : step === "payment" ? "Payment" : "Booking confirmed"}</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-4">
              {step === "details" && (
                <>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold">{selected.name}</div>
                      <div className="text-sm text-muted-foreground">{new Date(checkIn).toLocaleDateString()} – {new Date(checkOut).toLocaleDateString()} · {guests} guest(s)</div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold">${selected.price}<span className="text-sm font-normal">/night</span></div>
                    </div>
                  </div>
                  <Button className="w-full" onClick={() => setStep("payment")}>Continue to payment</Button>
                </>
              )}

              {step === "payment" && (
                <form onSubmit={submitPayment} className="grid gap-3">
                  <div className="grid gap-1">
                    <Label>Cardholder Name</Label>
                    <Input value={cardName} onChange={(e) => setCardName(e.target.value)} required />
                  </div>
                  <div className="grid gap-1">
                    <Label>Card Number</Label>
                    <Input inputMode="numeric" placeholder="4242 4242 4242 4242" value={cardNumber} onChange={(e) => setCardNumber(e.target.value)} required />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="grid gap-1">
                      <Label>Expiry (MM/YY)</Label>
                      <Input placeholder="12/29" value={expiry} onChange={(e) => setExpiry(e.target.value)} required />
                    </div>
                    <div className="grid gap-1">
                      <Label>CVV</Label>
                      <Input inputMode="numeric" placeholder="123" value={cvv} onChange={(e) => setCvv(e.target.value)} required />
                    </div>
                  </div>
                  {payError && <p className="text-sm text-destructive">{payError}</p>}
                  <Button type="submit" className="w-full">Pay and book</Button>
                </form>
              )}

              {step === "confirm" && (
                <div className="space-y-2">
                  <p className="text-sm">Your stay at <span className="font-medium">{selected.name}</span> is confirmed.</p>
                  {bookedId && <p className="text-sm">Booking ID: <span className="font-mono">{bookedId}</span></p>}
                  <p className="text-xs text-muted-foreground">We do not store card details. Data is saved locally for demo purposes.</p>
                  <Button className="w-full" onClick={() => { setSelected(null); }}>Close</Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
