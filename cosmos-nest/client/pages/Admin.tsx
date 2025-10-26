import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useUI } from "@/hooks/useUI";
import { addRoom, getBookings, getRooms, getUsers, saveRooms, saveBookings, Room, Booking, User } from "@/lib/storage";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Edit, Trash2, Eye, Plus, Users, Bed, DollarSign, Calendar as CalendarIcon } from "lucide-react";

export default function Admin() {
  const { user } = useAuth();
  const { openAuth } = useUI();

  const [rooms, setRooms] = useState<Room[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  
  // Form states
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [price, setPrice] = useState(180);
  const [capacity, setCapacity] = useState(2);
  const [amenities, setAmenities] = useState("King Bed, Wi‑Fi, Smart TV");
  const [description, setDescription] = useState("");

  useEffect(() => {
    document.title = "Admin Dashboard • AzureStay";
    loadData();
  }, []);

  const loadData = () => {
    setRooms(getRooms());
    setBookings(getBookings());
    setUsers(getUsers());
  };

  const bookingsCountByUser = useMemo(() => {
    const count = new Map<string, number>();
    bookings.forEach((b) => count.set(b.userId, (count.get(b.userId) || 0) + 1));
    return count;
  }, [bookings]);

  const totalRevenue = useMemo(() => {
    return bookings.reduce((sum, booking) => sum + booking.total, 0);
  }, [bookings]);

  const occupancyRate = useMemo(() => {
    const totalRoomNights = rooms.length * 30; // Assuming 30 days
    const bookedNights = bookings.reduce((sum, booking) => {
      const checkIn = new Date(booking.checkIn);
      const checkOut = new Date(booking.checkOut);
      const nights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
      return sum + nights;
    }, 0);
    return totalRoomNights > 0 ? Math.round((bookedNights / totalRoomNights) * 100) : 0;
  }, [rooms, bookings]);

  const resetForm = () => {
    setName("");
    setImage("");
    setPrice(180);
    setCapacity(2);
    setAmenities("King Bed, Wi‑Fi, Smart TV");
    setDescription("");
  };

  const openEditDialog = (room: Room) => {
    setSelectedRoom(room);
    setName(room.name);
    setImage(room.image);
    setPrice(room.price);
    setCapacity(room.capacity);
    setAmenities(room.amenities.join(", "));
    setDescription(room.description);
    setIsEditDialogOpen(true);
  };

  const openAddDialog = () => {
    resetForm();
    setSelectedRoom(null);
    setIsAddDialogOpen(true);
  };

  const submitRoom = (e: React.FormEvent) => {
    e.preventDefault();
    const roomData = {
      name: name.trim(),
      description: description.trim(),
      price: Math.max(0, price),
      capacity: Math.max(1, capacity),
      image: image.trim() || "https://images.unsplash.com/photo-1505692794403-34d4982fd1e9?q=80&w=1600&auto=format&fit=crop",
      amenities: amenities.split(",").map(a => a.trim()).filter(Boolean),
    };

    if (selectedRoom) {
      // Edit existing room
      const updatedRooms = rooms.map(room => 
        room.id === selectedRoom.id 
          ? { ...room, ...roomData }
          : room
      );
      saveRooms(updatedRooms);
      setRooms(updatedRooms);
      setIsEditDialogOpen(false);
    } else {
      // Add new room
      addRoom(roomData);
      loadData();
      setIsAddDialogOpen(false);
    }
    resetForm();
  };

  const deleteRoom = (roomId: string) => {
    const updatedRooms = rooms.filter(room => room.id !== roomId);
    saveRooms(updatedRooms);
    setRooms(updatedRooms);
  };

  const getBookingStatus = (booking: Booking) => {
    const now = new Date();
    const checkIn = new Date(booking.checkIn);
    const checkOut = new Date(booking.checkOut);

    if (now < checkIn) {
      return { status: "upcoming", label: "Upcoming", color: "bg-blue-100 text-blue-800" };
    } else if (now >= checkIn && now <= checkOut) {
      return { status: "current", label: "Current", color: "bg-green-100 text-green-800" };
    } else {
      return { status: "completed", label: "Completed", color: "bg-gray-100 text-gray-800" };
    }
  };

  const cancelBooking = (bookingId: string) => {
    const updatedBookings = bookings.filter(booking => booking.id !== bookingId);
    saveBookings(updatedBookings);
    setBookings(updatedBookings);
  };

  const getBookingStats = () => {
    const now = new Date();
    const upcoming = bookings.filter(b => new Date(b.checkIn) > now).length;
    const current = bookings.filter(b => {
      const checkIn = new Date(b.checkIn);
      const checkOut = new Date(b.checkOut);
      return now >= checkIn && now <= checkOut;
    }).length;
    const completed = bookings.filter(b => new Date(b.checkOut) < now).length;
    
    return { upcoming, current, completed };
  };

  if (!user) {
    return (
      <div className="max-w-xl mx-auto text-center space-y-4">
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">Sign in as an admin to access this page.</p>
        <Button onClick={openAuth}>Sign in</Button>
      </div>
    );
  }

  if (user.role !== "admin") {
    return (
      <div className="max-w-xl mx-auto text-center space-y-4">
        <h1 className="text-2xl font-bold">Access denied</h1>
        <p className="text-muted-foreground">You need admin privileges to view this page.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Dashboard Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalRevenue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">From {bookings.length} bookings</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Occupancy Rate</CardTitle>
            <Bed className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{occupancyRate}%</div>
            <p className="text-xs text-muted-foreground">Current month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{users.length}</div>
            <p className="text-xs text-muted-foreground">{users.filter(u => u.role === "admin").length} admins</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Rooms</CardTitle>
            <Bed className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{rooms.length}</div>
            <p className="text-xs text-muted-foreground">Available rooms</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="rooms" className="space-y-4">
        <TabsList>
          <TabsTrigger value="rooms">Room Management</TabsTrigger>
          <TabsTrigger value="bookings">Bookings</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
        </TabsList>

        {/* Room Management Tab */}
        <TabsContent value="rooms" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Room Management</h2>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={openAddDialog}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Room
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Add New Room</DialogTitle>
                </DialogHeader>
                <form onSubmit={submitRoom} className="grid gap-4">
            <div className="grid gap-2">
                    <Label htmlFor="name">Room Name</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="image">Image URL</Label>
              <Input id="image" value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://..." />
            </div>
                  <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
                      <Label htmlFor="price">Price per night ($)</Label>
              <Input id="price" type="number" min={0} value={price} onChange={(e) => setPrice(parseInt(e.target.value || "0"))} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="capacity">Capacity</Label>
              <Input id="capacity" type="number" min={1} value={capacity} onChange={(e) => setCapacity(parseInt(e.target.value || "1"))} />
            </div>
                  </div>
                  <div className="grid gap-2">
              <Label htmlFor="amenities">Amenities (comma separated)</Label>
              <Input id="amenities" value={amenities} onChange={(e) => setAmenities(e.target.value)} />
            </div>
                  <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>Cancel</Button>
                    <Button type="submit">Add Room</Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rooms.map((room) => (
              <Card key={room.id} className="overflow-hidden">
                <img src={room.image} alt={room.name} className="h-40 w-full object-cover" />
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="truncate">{room.name}</span>
                    <span className="text-base font-semibold">${room.price}/night</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground">Capacity: {room.capacity} guests</p>
                  <p className="text-sm text-muted-foreground line-clamp-2">{room.description || "No description"}</p>
                  <div className="flex flex-wrap gap-1">
                    {room.amenities.slice(0, 3).map((amenity) => (
                      <Badge key={amenity} variant="secondary" className="text-xs">{amenity}</Badge>
                    ))}
                    {room.amenities.length > 3 && (
                      <Badge variant="secondary" className="text-xs">+{room.amenities.length - 3} more</Badge>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => openEditDialog(room)}>
                      <Edit className="h-3 w-3 mr-1" />
                      Edit
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button size="sm" variant="destructive">
                          <Trash2 className="h-3 w-3 mr-1" />
                          Delete
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Room</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete "{room.name}"? This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => deleteRoom(room.id)}>Delete</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Bookings Tab */}
        <TabsContent value="bookings" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Booking Management</h2>
            <div className="text-sm text-muted-foreground">
              Total: {bookings.length} bookings
            </div>
          </div>

          {/* Booking Stats */}
          <div className="grid gap-4 md:grid-cols-3">
            {(() => {
              const stats = getBookingStats();
              return (
                <>
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Upcoming</CardTitle>
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stats.upcoming}</div>
                      <p className="text-xs text-muted-foreground">Future bookings</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Current</CardTitle>
                      <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stats.current}</div>
                      <p className="text-xs text-muted-foreground">Active stays</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Completed</CardTitle>
                      <CheckCircle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stats.completed}</div>
                      <p className="text-xs text-muted-foreground">Past stays</p>
                    </CardContent>
                  </Card>
                </>
              );
            })()}
          </div>

          {/* Bookings Table */}
          <Card>
            <CardHeader>
              <CardTitle>All Bookings</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Booking ID</TableHead>
                      <TableHead>Guest</TableHead>
                      <TableHead>Room</TableHead>
                      <TableHead>Check-in</TableHead>
                      <TableHead>Check-out</TableHead>
                      <TableHead>Guests</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {bookings.map((booking) => {
                      const guest = users.find(u => u.id === booking.userId);
                      const room = rooms.find(r => r.id === booking.roomId);
                      const status = getBookingStatus(booking);
                      return (
                        <TableRow key={booking.id}>
                          <TableCell className="font-mono text-sm">{booking.id}</TableCell>
                          <TableCell>
                            <div>
                              <div className="font-medium">{guest?.name || "Unknown"}</div>
                              <div className="text-sm text-muted-foreground">{guest?.email || "N/A"}</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div>
                              <div className="font-medium">{room?.name || "Unknown"}</div>
                              <div className="text-sm text-muted-foreground">${room?.price || 0}/night</div>
                            </div>
                          </TableCell>
                          <TableCell>{new Date(booking.checkIn).toLocaleDateString()}</TableCell>
                          <TableCell>{new Date(booking.checkOut).toLocaleDateString()}</TableCell>
                          <TableCell>{booking.guests}</TableCell>
                          <TableCell>
                            <Badge className={`${status.color} border-0`}>
                              {status.label}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right font-semibold">${booking.total}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1">
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => {
                                  // View booking details
                                  alert(`Booking Details:\nID: ${booking.id}\nGuest: ${guest?.name}\nRoom: ${room?.name}\nCheck-in: ${new Date(booking.checkIn).toLocaleDateString()}\nCheck-out: ${new Date(booking.checkOut).toLocaleDateString()}\nGuests: ${booking.guests}\nTotal: $${booking.total}`);
                                }}
                              >
                                <Eye className="h-3 w-3" />
                              </Button>
                              {status.status === "upcoming" && (
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button size="sm" variant="destructive">
                                      <Trash2 className="h-3 w-3" />
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>Cancel Booking</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        Are you sure you want to cancel this booking? This action cannot be undone.
                                        <br />
                                        <br />
                                        <strong>Booking ID:</strong> {booking.id}
                                        <br />
                                        <strong>Guest:</strong> {guest?.name}
                                        <br />
                                        <strong>Room:</strong> {room?.name}
                                        <br />
                                        <strong>Total:</strong> ${booking.total}
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Keep Booking</AlertDialogCancel>
                                      <AlertDialogAction onClick={() => cancelBooking(booking.id)}>
                                        Cancel Booking
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
        </CardContent>
      </Card>

          {/* Booking Summary */}
      <Card>
        <CardHeader>
              <CardTitle>Booking Summary</CardTitle>
        </CardHeader>
        <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <h4 className="font-semibold mb-2">Revenue by Month</h4>
                  <div className="space-y-2">
                    {(() => {
                      const monthlyRevenue = bookings.reduce((acc, booking) => {
                        const month = new Date(booking.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
                        acc[month] = (acc[month] || 0) + booking.total;
                        return acc;
                      }, {} as Record<string, number>);
                      
                      return Object.entries(monthlyRevenue).map(([month, revenue]) => (
                        <div key={month} className="flex justify-between text-sm">
                          <span>{month}</span>
                          <span className="font-semibold">${revenue.toLocaleString()}</span>
                        </div>
                      ));
                    })()}
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Popular Rooms</h4>
                  <div className="space-y-2">
                    {(() => {
                      const roomBookings = bookings.reduce((acc, booking) => {
                        const room = rooms.find(r => r.id === booking.roomId);
                        if (room) {
                          acc[room.name] = (acc[room.name] || 0) + 1;
                        }
                        return acc;
                      }, {} as Record<string, number>);
                      
                      return Object.entries(roomBookings)
                        .sort(([,a], [,b]) => b - a)
                        .slice(0, 5)
                        .map(([roomName, count]) => (
                          <div key={roomName} className="flex justify-between text-sm">
                            <span className="truncate">{roomName}</span>
                            <span className="font-semibold">{count} bookings</span>
                          </div>
                        ));
                    })()}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Users Tab */}
        <TabsContent value="users" className="space-y-4">
          <h2 className="text-2xl font-bold">User Management</h2>
          <Card>
            <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                      <TableHead>Join Date</TableHead>
                  <TableHead className="text-right">Bookings</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell className="font-medium">{u.name}</TableCell>
                    <TableCell>{u.email}</TableCell>
                        <TableCell>
                          <Badge variant={u.role === "admin" ? "default" : "secondary"}>
                            {u.role}
                          </Badge>
                        </TableCell>
                        <TableCell>{new Date(u.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell className="text-right">{bookingsCountByUser.get(u.id) || 0}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
        </TabsContent>
      </Tabs>

      {/* Edit Room Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Room</DialogTitle>
          </DialogHeader>
          <form onSubmit={submitRoom} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-name">Room Name</Label>
              <Input id="edit-name" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-image">Image URL</Label>
              <Input id="edit-image" value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://..." />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-price">Price per night ($)</Label>
                <Input id="edit-price" type="number" min={0} value={price} onChange={(e) => setPrice(parseInt(e.target.value || "0"))} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-capacity">Capacity</Label>
                <Input id="edit-capacity" type="number" min={1} value={capacity} onChange={(e) => setCapacity(parseInt(e.target.value || "1"))} />
        </div>
      </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-amenities">Amenities (comma separated)</Label>
              <Input id="edit-amenities" value={amenities} onChange={(e) => setAmenities(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-description">Description</Label>
              <Textarea id="edit-description" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
              <Button type="submit">Save Changes</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
