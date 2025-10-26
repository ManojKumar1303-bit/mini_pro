import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useUI } from "@/hooks/useUI";
import { getRooms, Room, addBooking } from "@/lib/storage";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Calendar, Users, Wifi, Car, Coffee, Utensils, Dumbbell, Waves, Mountain, Star, MapPin, Clock } from "lucide-react";

export default function RoomDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { openAuth } = useUI();
  
  const [room, setRoom] = useState<Room | null>(null);
  const [checkIn, setCheckIn] = useState<string>("");
  const [checkOut, setCheckOut] = useState<string>("");
  const [guests, setGuests] = useState<number>(2);
  const [isBookingDialogOpen, setIsBookingDialogOpen] = useState(false);
  const [bookingStep, setBookingStep] = useState<"details" | "payment" | "confirm">("details");
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [payError, setPayError] = useState<string | null>(null);
  const [bookedId, setBookedId] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      const rooms = getRooms();
      const foundRoom = rooms.find(r => r.id === id);
      if (foundRoom) {
        setRoom(foundRoom);
        document.title = `${foundRoom.name} • AzureStay`;
      } else {
        navigate('/');
      }
    }

    // Set default dates
    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);
    setCheckIn(today.toISOString().slice(0, 10));
    setCheckOut(tomorrow.toISOString().slice(0, 10));
  }, [id, navigate]);

  const getAmenityIcon = (amenity: string) => {
    const lowerAmenity = amenity.toLowerCase();
    if (lowerAmenity.includes('wifi') || lowerAmenity.includes('wi-fi')) return Wifi;
    if (lowerAmenity.includes('parking') || lowerAmenity.includes('car')) return Car;
    if (lowerAmenity.includes('coffee') || lowerAmenity.includes('kitchen')) return Coffee;
    if (lowerAmenity.includes('restaurant') || lowerAmenity.includes('dining')) return Utensils;
    if (lowerAmenity.includes('gym') || lowerAmenity.includes('fitness')) return Dumbbell;
    if (lowerAmenity.includes('pool') || lowerAmenity.includes('beach')) return Waves;
    if (lowerAmenity.includes('mountain') || lowerAmenity.includes('view')) return Mountain;
    return Star;
  };

  const calculateNights = () => {
    if (!checkIn || !checkOut) return 0;
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const calculateTotal = () => {
    if (!room) return 0;
    return room.price * calculateNights();
  };

  const handleBookNow = () => {
    if (!user) {
      openAuth();
      return;
    }
    setIsBookingDialogOpen(true);
    setBookingStep("details");
    setPayError(null);
  };

  const submitPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setPayError(null);
    const cleanNum = cardNumber.replace(/\s|-/g, "");
    if (!cardName.trim() || cleanNum.length < 12 || !/^(0[1-9]|1[0-2])\/[0-9]{2}$/.test(expiry) || cvv.length < 3) {
      setPayError("Please enter valid payment details");
      return;
    }
    if (!user || !room) return;
    
    const result = addBooking({ 
      userId: user.id, 
      roomId: room.id, 
      checkIn, 
      checkOut, 
      guests 
    });
    setBookedId(result.booking.id);
    setBookingStep("confirm");
  };

  if (!room) {
    return (
      <div className="max-w-xl mx-auto text-center space-y-4">
        <h1 className="text-2xl font-bold">Room not found</h1>
        <Button onClick={() => navigate('/')}>Back to Home</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Button variant="outline" onClick={() => navigate('/')}>
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Rooms
      </Button>

      {/* Room Images */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="md:col-span-2">
          <img 
            src={room.image} 
            alt={room.name} 
            className="w-full h-96 object-cover rounded-lg" 
          />
        </div>
        <div className="space-y-4">
          <img 
            src={room.image} 
            alt={room.name} 
            className="w-full h-44 object-cover rounded-lg" 
          />
          <img 
            src={room.image} 
            alt={room.name} 
            className="w-full h-44 object-cover rounded-lg" 
          />
        </div>
      </div>

      {/* Room Info */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {/* Room Header */}
          <div>
            <h1 className="text-3xl font-bold mb-2">{room.name}</h1>
            <div className="flex items-center gap-4 text-muted-foreground">
              <div className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                <span>AzureStay Hotel</span>
              </div>
              <div className="flex items-center gap-1">
                <Users className="h-4 w-4" />
                <span>Up to {room.capacity} guests</span>
              </div>
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <span>4.8 (127 reviews)</span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <h2 className="text-xl font-semibold mb-3">About this room</h2>
            <p className="text-muted-foreground leading-relaxed">{room.description}</p>
          </div>

          {/* Amenities */}
          <div>
            <h2 className="text-xl font-semibold mb-3">Amenities</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {room.amenities.map((amenity) => {
                const Icon = getAmenityIcon(amenity);
                return (
                  <div key={amenity} className="flex items-center gap-3">
                    <Icon className="h-5 w-5 text-primary" />
                    <span>{amenity}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Reviews */}
          <div>
            <h2 className="text-xl font-semibold mb-3">Guest Reviews</h2>
            <div className="space-y-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                      <span className="text-sm font-semibold">S</span>
                    </div>
                    <div>
                      <p className="font-semibold">Sarah M.</p>
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                        ))}
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    "Absolutely stunning room with amazing ocean views. The amenities were top-notch and the staff was incredibly helpful."
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                      <span className="text-sm font-semibold">J</span>
                    </div>
                    <div>
                      <p className="font-semibold">John D.</p>
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                        ))}
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    "Perfect location and beautiful room. Will definitely be back!"
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        {/* Booking Card */}
        <div className="lg:col-span-1">
          <Card className="sticky top-6">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold">${room.price}</div>
                  <div className="text-sm text-muted-foreground">per night</div>
                </div>
                <Badge variant="secondary">Available</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3">
                <div className="grid gap-2">
                  <Label>Check-in</Label>
                  <Input 
                    type="date" 
                    value={checkIn} 
                    onChange={(e) => setCheckIn(e.target.value)}
                    min={new Date().toISOString().slice(0, 10)}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Check-out</Label>
                  <Input 
                    type="date" 
                    value={checkOut} 
                    onChange={(e) => setCheckOut(e.target.value)}
                    min={checkIn || new Date().toISOString().slice(0, 10)}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Guests</Label>
                  <Input 
                    type="number" 
                    min={1} 
                    max={room.capacity} 
                    value={guests} 
                    onChange={(e) => setGuests(parseInt(e.target.value || "1"))}
                  />
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>${room.price} × {calculateNights()} nights</span>
                  <span>${room.price * calculateNights()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Service fee</span>
                  <span>$0</span>
                </div>
                <Separator />
                <div className="flex justify-between font-semibold">
                  <span>Total</span>
                  <span>${calculateTotal()}</span>
                </div>
              </div>

              <Button 
                className="w-full" 
                size="lg"
                onClick={handleBookNow}
                disabled={!checkIn || !checkOut || guests < 1}
              >
                <Calendar className="h-4 w-4 mr-2" />
                Book Now
              </Button>

              <p className="text-xs text-muted-foreground text-center">
                You won't be charged until booking is confirmed
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Booking Dialog */}
      <Dialog open={isBookingDialogOpen} onOpenChange={setIsBookingDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {bookingStep === "details" ? "Booking Details" : 
               bookingStep === "payment" ? "Payment Information" : 
               "Booking Confirmed"}
            </DialogTitle>
          </DialogHeader>
          
          {bookingStep === "details" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold">{room.name}</div>
                  <div className="text-sm text-muted-foreground">
                    {new Date(checkIn).toLocaleDateString()} – {new Date(checkOut).toLocaleDateString()} · {guests} guest(s)
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold">${calculateTotal()}</div>
                  <div className="text-sm text-muted-foreground">{calculateNights()} nights</div>
                </div>
              </div>
              <Button className="w-full" onClick={() => setBookingStep("payment")}>
                Continue to Payment
              </Button>
            </div>
          )}

          {bookingStep === "payment" && (
            <form onSubmit={submitPayment} className="space-y-4">
              <div className="grid gap-3">
                <div className="grid gap-2">
                  <Label>Cardholder Name</Label>
                  <Input value={cardName} onChange={(e) => setCardName(e.target.value)} required />
                </div>
                <div className="grid gap-2">
                  <Label>Card Number</Label>
                  <Input 
                    inputMode="numeric" 
                    placeholder="4242 4242 4242 4242" 
                    value={cardNumber} 
                    onChange={(e) => setCardNumber(e.target.value)} 
                    required 
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="grid gap-2">
                    <Label>Expiry (MM/YY)</Label>
                    <Input 
                      placeholder="12/29" 
                      value={expiry} 
                      onChange={(e) => setExpiry(e.target.value)} 
                      required 
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>CVV</Label>
                    <Input 
                      inputMode="numeric" 
                      placeholder="123" 
                      value={cvv} 
                      onChange={(e) => setCvv(e.target.value)} 
                      required 
                    />
                  </div>
                </div>
              </div>
              {payError && <p className="text-sm text-destructive">{payError}</p>}
              <Button type="submit" className="w-full">
                Pay ${calculateTotal()} and Book
              </Button>
            </form>
          )}

          {bookingStep === "confirm" && (
            <div className="space-y-4 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-2">Booking Confirmed!</h3>
                <p className="text-muted-foreground mb-4">
                  Your stay at <span className="font-medium">{room.name}</span> is confirmed.
                </p>
                {bookedId && (
                  <p className="text-sm bg-muted p-3 rounded-lg font-mono">
                    Booking ID: {bookedId}
                  </p>
                )}
                <p className="text-xs text-muted-foreground mt-4">
                  We do not store card details. Data is saved locally for demo purposes.
                </p>
              </div>
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  className="flex-1" 
                  onClick={() => setIsBookingDialogOpen(false)}
                >
                  Close
                </Button>
                <Button 
                  className="flex-1" 
                  onClick={() => {
                    setIsBookingDialogOpen(false);
                    navigate('/dashboard');
                  }}
                >
                  View Bookings
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
