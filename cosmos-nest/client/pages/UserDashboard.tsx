import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useUI } from "@/hooks/useUI";
import { getUserBookings, getRooms, Booking, Room } from "@/lib/storage";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, MapPin, Users, CreditCard, Clock, CheckCircle, XCircle } from "lucide-react";

export default function UserDashboard() {
  const { user } = useAuth();
  const { openAuth } = useUI();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);

  useEffect(() => {
    if (user) {
      document.title = "My Bookings • AzureStay";
      loadUserData();
    }
  }, [user]);

  const loadUserData = () => {
    if (!user) return;
    setBookings(getUserBookings(user.id));
    setRooms(getRooms());
  };

  const getBookingStatus = (booking: Booking) => {
    const now = new Date();
    const checkIn = new Date(booking.checkIn);
    const checkOut = new Date(booking.checkOut);

    if (now < checkIn) {
      return { status: "upcoming", label: "Upcoming", icon: Clock, color: "bg-blue-100 text-blue-800" };
    } else if (now >= checkIn && now <= checkOut) {
      return { status: "current", label: "Current", icon: CheckCircle, color: "bg-green-100 text-green-800" };
    } else {
      return { status: "completed", label: "Completed", icon: CheckCircle, color: "bg-gray-100 text-gray-800" };
    }
  };

  const getTotalSpent = () => {
    return bookings.reduce((sum, booking) => sum + booking.total, 0);
  };

  const getUpcomingBookings = () => {
    const now = new Date();
    return bookings.filter(booking => new Date(booking.checkIn) > now);
  };

  if (!user) {
    return (
      <div className="max-w-xl mx-auto text-center space-y-4">
        <h1 className="text-2xl font-bold">My Bookings</h1>
        <p className="text-muted-foreground">Sign in to view your bookings.</p>
        <Button onClick={openAuth}>Sign in</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-lg p-6">
        <h1 className="text-3xl font-bold mb-2">Welcome back, {user.name}!</h1>
        <p className="text-muted-foreground">Manage your bookings and explore new destinations.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{bookings.length}</div>
            <p className="text-xs text-muted-foreground">All time</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getUpcomingBookings().length}</div>
            <p className="text-xs text-muted-foreground">Future stays</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${getTotalSpent().toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">All bookings</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Member Since</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{new Date(user.createdAt).getFullYear()}</div>
            <p className="text-xs text-muted-foreground">Loyal customer</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="bookings" className="space-y-4">
        <TabsList>
          <TabsTrigger value="bookings">My Bookings</TabsTrigger>
          <TabsTrigger value="favorites">Favorites</TabsTrigger>
          <TabsTrigger value="profile">Profile</TabsTrigger>
        </TabsList>

        {/* Bookings Tab */}
        <TabsContent value="bookings" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Booking History</h2>
            <Button onClick={() => window.location.href = '/'}>
              <MapPin className="h-4 w-4 mr-2" />
              Book New Stay
            </Button>
          </div>

          {bookings.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No bookings yet</h3>
                <p className="text-muted-foreground mb-4">Start your journey by booking your first stay!</p>
                <Button onClick={() => window.location.href = '/'}>Browse Rooms</Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {bookings.map((booking) => {
                const room = rooms.find(r => r.id === booking.roomId);
                const status = getBookingStatus(booking);
                const StatusIcon = status.icon;

                return (
                  <Card key={booking.id} className="overflow-hidden">
                    <div className="grid md:grid-cols-3 gap-4 p-6">
                      <div className="md:col-span-1">
                        <img 
                          src={room?.image || "https://images.unsplash.com/photo-1505692794403-34d4982fd1e9?q=80&w=1600&auto=format&fit=crop"} 
                          alt={room?.name || "Room"} 
                          className="w-full h-48 md:h-full object-cover rounded-lg" 
                        />
                      </div>
                      <div className="md:col-span-2 space-y-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="text-xl font-semibold">{room?.name || "Unknown Room"}</h3>
                            <p className="text-muted-foreground">{room?.description || "No description"}</p>
                          </div>
                          <Badge className={`${status.color} border-0`}>
                            <StatusIcon className="h-3 w-3 mr-1" />
                            {status.label}
                          </Badge>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <p className="font-medium text-muted-foreground">Check-in</p>
                            <p>{new Date(booking.checkIn).toLocaleDateString()}</p>
                          </div>
                          <div>
                            <p className="font-medium text-muted-foreground">Check-out</p>
                            <p>{new Date(booking.checkOut).toLocaleDateString()}</p>
                          </div>
                          <div>
                            <p className="font-medium text-muted-foreground">Guests</p>
                            <p>{booking.guests}</p>
                          </div>
                          <div>
                            <p className="font-medium text-muted-foreground">Total</p>
                            <p className="font-semibold">${booking.total}</p>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {room?.amenities.slice(0, 4).map((amenity) => (
                            <Badge key={amenity} variant="secondary" className="text-xs">
                              {amenity}
                            </Badge>
                          ))}
                          {room?.amenities && room.amenities.length > 4 && (
                            <Badge variant="secondary" className="text-xs">
                              +{room.amenities.length - 4} more
                            </Badge>
                          )}
                        </div>

                        <div className="flex justify-between items-center pt-2 border-t">
                          <p className="text-xs text-muted-foreground">
                            Booking ID: <span className="font-mono">{booking.id}</span>
                          </p>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline">
                              View Details
                            </Button>
                            {status.status === "upcoming" && (
                              <Button size="sm" variant="destructive">
                                Cancel
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* Favorites Tab */}
        <TabsContent value="favorites" className="space-y-4">
          <h2 className="text-2xl font-bold">Favorite Rooms</h2>
          <Card>
            <CardContent className="text-center py-12">
              <MapPin className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No favorites yet</h3>
              <p className="text-muted-foreground mb-4">Save rooms you love for easy booking later!</p>
              <Button onClick={() => window.location.href = '/'}>Browse Rooms</Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Profile Tab */}
        <TabsContent value="profile" className="space-y-4">
          <h2 className="text-2xl font-bold">Profile Information</h2>
          <Card>
            <CardContent className="space-y-4 p-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Full Name</label>
                  <p className="text-lg">{user.name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Email</label>
                  <p className="text-lg">{user.email}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Member Since</label>
                  <p className="text-lg">{new Date(user.createdAt).toLocaleDateString()}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Account Type</label>
                  <Badge variant={user.role === "admin" ? "default" : "secondary"}>
                    {user.role}
                  </Badge>
                </div>
              </div>
              <div className="pt-4 border-t">
                <Button variant="outline">Edit Profile</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
