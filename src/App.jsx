
import { useEffect, useState } from "react";
import "./App.css";
import { apiRequest } from "./api";

const emptyRoom = {
  roomNumber: "",
  name: "",
  location: "",
  capacity: "",
  description: "",
};

function App() {
  const [user, setUser] = useState(() => {
    const saved = sessionStorage.getItem("rb_user");
    return saved ? JSON.parse(saved) : null;
  });

  const [activeTab, setActiveTab] = useState("Login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [purpose, setPurpose] = useState("");
  const [page, setPage] = useState("rooms");

  const [roomForm, setRoomForm] = useState(emptyRoom);
  const [editingRoom, setEditingRoom] = useState(null);

  const isAdmin = user?.role === "ADMIN";

  useEffect(() => {
    if (user) {
      loadRooms();
      loadBookings();
    }
  }, [user]);

  async function loadRooms() {
    try {
      const data = await apiRequest("/api/rooms");
      setRooms(Array.isArray(data) ? data : []);
    } catch (error) {
      setMessage("Unable to load rooms: " + error.message);
    }
  }

  async function loadBookings() {
    try {
      const endpoint =
        user?.role === "ADMIN" ? "/api/admin/bookings" : "/api/bookings";

      const data = await apiRequest(endpoint);
      setBookings(Array.isArray(data) ? data : []);
    } catch (error) {
      setMessage("Unable to load bookings: " + error.message);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const endpoint =
        activeTab === "Login"
          ? "/api/auth/login"
          : "/api/auth/register";

      const body =
        activeTab === "Login"
          ? { email, password }
          : { name, email, password };

      const data = await apiRequest(endpoint, {
        method: "POST",
        body: JSON.stringify(body),
      });

      sessionStorage.setItem("rb_token", data.token);
      sessionStorage.setItem("rb_user", JSON.stringify(data.user));

      setUser(data.user);
      setPassword("");
      setPage(data.user.role === "ADMIN" ? "overview" : "rooms");
      setMessage("Authentication successful!");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleBooking(event) {
    event.preventDefault();

    if (new Date(endTime) <= new Date(startTime)) {
      setMessage("End time must be after start time.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      await apiRequest("/api/bookings", {
        method: "POST",
        body: JSON.stringify({
          roomId: selectedRoom.id,
          startTime: new Date(startTime).toISOString(),
          endTime: new Date(endTime).toISOString(),
          purpose,
        }),
      });

      setMessage("Room booked successfully!");
      setSelectedRoom(null);
      setStartTime("");
      setEndTime("");
      setPurpose("");

      await loadBookings();
      setPage("bookings");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function cancelBooking(id) {
    if (!window.confirm("Are you sure you want to cancel this booking?")) {
      return;
    }

    try {
      await apiRequest(`/api/bookings/${id}/cancel`, {
        method: "PATCH",
      });

      setMessage("Booking cancelled successfully!");
      await loadBookings();
    } catch (error) {
      setMessage(error.message);
    }
  }

  function startAddRoom() {
    setEditingRoom(null);
    setRoomForm(emptyRoom);
    setPage("roomForm");
    setMessage("");
  }

  function startEditRoom(room) {
    setEditingRoom(room);
    setRoomForm({
      roomNumber: room.roomNumber || "",
      name: room.name || "",
      location: room.location || "",
      capacity: String(room.capacity || ""),
      description: room.description || "",
    });
    setPage("roomForm");
    setMessage("");
  }

  async function saveRoom(event) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    const body = {
      ...roomForm,
      capacity: Number(roomForm.capacity),
    };

    try {
      const endpoint = editingRoom
        ? `/api/admin/rooms/${editingRoom.id}`
        : "/api/admin/rooms";

      await apiRequest(endpoint, {
        method: editingRoom ? "PUT" : "POST",
        body: JSON.stringify(body),
      });

      setMessage(
        editingRoom
          ? "Room updated successfully!"
          : "Room added successfully!"
      );

      setRoomForm(emptyRoom);
      setEditingRoom(null);

      await loadRooms();
      setPage("manageRooms");
    } catch (error) {
      setMessage("Unable to save room: " + error.message);
    } finally {
      setLoading(false);
    }
  }

  async function deactivateRoom(room) {
    if (
      !window.confirm(
        `Are you sure you want to deactivate ${room.name}?`
      )
    ) {
      return;
    }

    try {
      await apiRequest(`/api/admin/rooms/${room.id}`, {
        method: "DELETE",
      });

      setMessage("Room deactivated successfully!");
      await loadRooms();
    } catch (error) {
      setMessage("Unable to deactivate room: " + error.message);
    }
  }

  function logout() {
    sessionStorage.removeItem("rb_token");
    sessionStorage.removeItem("rb_user");
    setUser(null);
    setRooms([]);
    setBookings([]);
    setSelectedRoom(null);
    setPage("rooms");
    setMessage("");
  }

  function switchTab(tab) {
    setActiveTab(tab);
    setMessage("");
    setName("");
    setEmail("");
    setPassword("");
  }

  if (!user) {
    return (
      <div className="app">
        <nav className="navbar">
          <h2>Room<span>Book</span></h2>
          <div className="nav-links">
            <button onClick={() => switchTab("Login")}>Login</button>
            <button onClick={() => switchTab("Register")}>Register</button>
          </div>
        </nav>

        <main className="main-content">
          <section className="welcome-section">
            <p className="tagline">ROOM BOOKING MANAGEMENT SYSTEM</p>
            <h1>Find your space.<br />Book with ease.</h1>
            <p className="description">
              Discover available rooms and manage your bookings
              with a simple and convenient experience.
            </p>
          </section>

          <section className="auth-card">
            <h2>{activeTab}</h2>
            <p className="card-description">
              {activeTab === "Login"
                ? "Welcome back! Sign in to continue."
                : "Create an account to get started."}
            </p>

            <form onSubmit={handleSubmit}>
              {activeTab === "Register" && (
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              )}

              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Password</label>
                <input
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={8}
                  maxLength={72}
                  required
                />
              </div>

              <button className="submit-btn" type="submit" disabled={loading}>
                {loading
                  ? "Please wait..."
                  : activeTab === "Login"
                    ? "Sign In"
                    : "Create Account"}
              </button>
            </form>

            {message && <p className="auth-message">{message}</p>}

            <p className="switch-text">
              {activeTab === "Login"
                ? "Don't have an account?"
                : "Already have an account?"}
              <button
                className="switch-btn"
                onClick={() =>
                  switchTab(activeTab === "Login" ? "Register" : "Login")
                }
              >
                {activeTab === "Login" ? " Register" : " Login"}
              </button>
            </p>
          </section>
        </main>

        <footer>© 2026 RoomBook. Room Booking Management System.</footer>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <nav className="navbar">
        <h2>Room<span>Book</span></h2>
        <div className="nav-links">
          <span>
            {isAdmin ? "Administrator" : "Welcome"}, {user.name}
          </span>
          <button onClick={logout}>Logout</button>
        </div>
      </nav>

      <main className="dashboard-content">
        <section className="dashboard-heading">
          <p className="tagline">
            {isAdmin ? "ADMIN CONTROL CENTER" : "YOUR PERSONAL WORKSPACE"}
          </p>
          <h1>Hello, {user.name}!</h1>
          <p>
            {isAdmin
              ? "Manage rooms and monitor reservations."
              : "Find a room and manage your reservations."}
          </p>
        </section>

        <div className="dashboard-tabs">
          {isAdmin && (
            <button
              className={page === "overview" ? "active-tab" : ""}
              onClick={() => setPage("overview")}
            >
              Overview
            </button>
          )}

          {isAdmin && (
            <button
              className={page === "manageRooms" || page === "roomForm" ? "active-tab" : ""}
              onClick={() => {
                setPage("manageRooms");
                setMessage("");
              }}
            >
              Manage Rooms
            </button>
          )}

          {isAdmin && (
            <button
              className={page === "allBookings" ? "active-tab" : ""}
              onClick={async () => {
                setPage("allBookings");
                setMessage("");
                await loadBookings();
              }}
            >
              All Bookings
            </button>
          )}

          <button
            className={page === "rooms" ? "active-tab" : ""}
            onClick={() => {
              setPage("rooms");
              setMessage("");
              loadRooms();
            }}
          >
            Available Rooms
          </button>

          <button
            className={page === "bookings" ? "active-tab" : ""}
            onClick={async () => {
              setPage("bookings");
              setMessage("");
              await loadBookings();
            }}
          >
            My Bookings
          </button>
        </div>

        {message && <p className="dashboard-message">{message}</p>}

        {page === "overview" && isAdmin && (
          <section>
            <h2>Dashboard Overview</h2>

            <div className="admin-stats">
              <article className="stat-card">
                <span>Total Active Rooms</span>
                <strong>{rooms.length}</strong>
              </article>

              <article className="stat-card">
                <span>Total Bookings</span>
                <strong>{bookings.length}</strong>
              </article>

              <article className="stat-card">
                <span>Confirmed Bookings</span>
                <strong>
                  {bookings.filter((b) => b.status === "CONFIRMED").length}
                </strong>
              </article>

              <article className="stat-card">
                <span>Cancelled Bookings</span>
                <strong>
                  {bookings.filter((b) => b.status === "CANCELLED").length}
                </strong>
              </article>
            </div>

            <div className="admin-welcome-card">
              <h3>Welcome to RoomBook Admin</h3>
              <p>
                Use Manage Rooms to add, update or deactivate rooms.
                Use All Bookings to monitor reservations.
              </p>
              <button
                className="submit-btn"
                onClick={() => setPage("manageRooms")}
              >
                Manage Rooms
              </button>
            </div>
          </section>
        )}

        {page === "manageRooms" && isAdmin && (
          <section>
            <div className="section-title-row">
              <h2>Manage Rooms</h2>
              <button className="admin-action-btn" onClick={startAddRoom}>
                + Add New Room
              </button>
            </div>

            {rooms.length === 0 ? (
              <p>No active rooms available.</p>
            ) : (
              <div className="room-grid">
                {rooms.map((room) => (
                  <article className="room-card" key={room.id}>
                    <h3>{room.name}</h3>
                    <p>Room: {room.roomNumber}</p>
                    <p>Location: {room.location}</p>
                    <p>Capacity: {room.capacity} people</p>
                    <p>{room.description}</p>

                    <div className="admin-card-actions">
                      <button
                        className="edit-btn"
                        onClick={() => startEditRoom(room)}
                      >
                        Edit
                      </button>
                      <button
                        className="deactivate-btn"
                        onClick={() => deactivateRoom(room)}
                      >
                        Deactivate
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {page === "roomForm" && isAdmin && (
          <section className="admin-form-card">
            <h2>{editingRoom ? "Edit Room" : "Add New Room"}</h2>

            <form onSubmit={saveRoom}>
              <div className="form-group">
                <label>Room Number</label>
                <input
                  value={roomForm.roomNumber}
                  onChange={(e) =>
                    setRoomForm({ ...roomForm, roomNumber: e.target.value })
                  }
                  maxLength={20}
                  required
                />
              </div>

              <div className="form-group">
                <label>Room Name</label>
                <input
                  value={roomForm.name}
                  onChange={(e) =>
                    setRoomForm({ ...roomForm, name: e.target.value })
                  }
                  maxLength={100}
                  required
                />
              </div>

              <div className="form-group">
                <label>Location</label>
                <input
                  value={roomForm.location}
                  onChange={(e) =>
                    setRoomForm({ ...roomForm, location: e.target.value })
                  }
                  maxLength={150}
                  required
                />
              </div>

              <div className="form-group">
                <label>Capacity</label>
                <input
                  type="number"
                  min="1"
                  value={roomForm.capacity}
                  onChange={(e) =>
                    setRoomForm({ ...roomForm, capacity: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={roomForm.description}
                  onChange={(e) =>
                    setRoomForm({ ...roomForm, description: e.target.value })
                  }
                  maxLength={500}
                />
              </div>

              <button className="submit-btn" type="submit" disabled={loading}>
                {loading
                  ? "Saving..."
                  : editingRoom
                    ? "Update Room"
                    : "Add Room"}
              </button>

              <button
                className="secondary-btn"
                type="button"
                onClick={() => {
                  setPage("manageRooms");
                  setEditingRoom(null);
                  setRoomForm(emptyRoom);
                  setMessage("");
                }}
              >
                Back to Manage Rooms
              </button>
            </form>
          </section>
        )}

        {page === "allBookings" && isAdmin && (
          <section>
            <h2>All User Bookings</h2>

            {bookings.length === 0 ? (
              <p>No bookings found.</p>
            ) : (
              <div className="booking-list">
                {bookings.map((booking) => (
                  <article className="booking-card" key={booking.id}>
                    <h3>Booking ID: {booking.id}</h3>
                    <p>User ID: {booking.userId}</p>
                    <p>Room ID: {booking.roomId}</p>
                    <p>Purpose: {booking.purpose}</p>
                    <p>
                      Start: {new Date(booking.startTime).toLocaleString()}
                    </p>
                    <p>
                      End: {new Date(booking.endTime).toLocaleString()}
                    </p>
                    <p>Status: {booking.status}</p>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {page === "rooms" && (
          <section>
            <h2>Available Rooms</h2>

            {rooms.length === 0 ? (
              <p>No active rooms found.</p>
            ) : (
              <div className="room-grid">
                {rooms.map((room) => (
                  <article className="room-card" key={room.id}>
                    <h3>{room.name}</h3>
                    <p>Room: {room.roomNumber}</p>
                    <p>Location: {room.location}</p>
                    <p>Capacity: {room.capacity} people</p>
                    <p>{room.description}</p>
                    <button
                      className="submit-btn"
                      onClick={() => {
                        setSelectedRoom(room);
                        setMessage("");
                      }}
                    >
                      Book This Room
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {page === "bookings" && (
          <section>
            <h2>My Bookings</h2>

            {bookings.length === 0 ? (
              <p>You have no bookings yet.</p>
            ) : (
              <div className="booking-list">
                {bookings.map((booking) => (
                  <article className="booking-card" key={booking.id}>
                    <h3>Room ID: {booking.roomId}</h3>
                    <p>Purpose: {booking.purpose}</p>
                    <p>Start: {new Date(booking.startTime).toLocaleString()}</p>
                    <p>End: {new Date(booking.endTime).toLocaleString()}</p>
                    <p>Status: {booking.status}</p>

                    {booking.status === "CONFIRMED" && (
                      <button
                        className="cancel-btn"
                        onClick={() => cancelBooking(booking.id)}
                      >
                        Cancel Booking
                      </button>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {selectedRoom && (
          <div className="modal-overlay">
            <section className="booking-modal">
              <button
                className="close-btn"
                onClick={() => setSelectedRoom(null)}
              >
                ×
              </button>

              <h2>Book {selectedRoom.name}</h2>

              <form onSubmit={handleBooking}>
                <label>Start Date and Time</label>
                <input
                  type="datetime-local"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  required
                />

                <label>End Date and Time</label>
                <input
                  type="datetime-local"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  required
                />

                <label>Purpose</label>
                <textarea
                  placeholder="Why do you need this room?"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  maxLength={300}
                  required
                />

                <button
                  type="submit"
                  className="submit-btn"
                  disabled={loading}
                >
                  {loading ? "Booking..." : "Confirm Booking"}
                </button>
              </form>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
