import { useEffect, useState } from "react";
import "./App.css";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";

import {
  Card,
  Form,
  Button,
  Table,
  Badge,
  Alert,
} from "react-bootstrap";

import L from "leaflet";
import "leaflet/dist/leaflet.css";

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

function MoveMap({ location }) {
  const map = useMap();

  useEffect(() => {
    if (location) {
      map.flyTo(
        [location.latitude, location.longitude],
        15
      );
    }
  }, [location, map]);

  return null;
}

function App() {
  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [course, setCourse] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");

  const [students, setStudents] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !firstname.trim() ||
      !lastname.trim() ||
      !course ||
      !email.trim() ||
      !address.trim()
    ) {
      setError("Please complete all fields.");
      return;
    }

    if (!email.includes("@")) {
      setError("Please enter a valid email.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          address
        )}`
      );

      const data = await response.json();

      if (data.length === 0) {
        setError("Address not found.");
        return;
      }

      const result = data[0];

      const newStudent = {
        id: Date.now(),
        firstname: firstname,
        lastname: lastname,
        course: course,
        email: email,
        address: address,
        latitude: Number(result.lat),
        longitude: Number(result.lon),
      };

      setStudents((prev) => [
        ...prev,
        newStudent,
      ]);

      setSelectedLocation(newStudent);

      setFirstname("");
      setLastname("");
      setCourse("");
      setEmail("");
      setAddress("");
    } catch (error) {
      console.error(error);
      setError("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (id) => {
    const updatedStudents = students.filter(
      (student) => student.id !== id
    );

    setStudents(updatedStudents);

    if (selectedLocation?.id === id) {
      setSelectedLocation(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#0d1117] text-[#f0f6fc]">

      <header className="border-b border-[#30363d] bg-[#010409]">
        <div className="mx-auto flex max-w-[1700px] flex-col gap-4 px-5 py-6 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <p className="mb-1 text-sm font-semibold text-[#58a6ff]">
              Student Management
            </p>

            <h1 className="text-3xl font-bold text-white">
              Student Location System
            </h1>

            <p className="mt-1 text-sm text-[#8b949e]">
              Register student information and view their location on the map.
            </p>
          </div>

          <div className="rounded-md border border-[#30363d] bg-[#161b22] px-6 py-3">
            <p className="text-xs text-[#8b949e]">
              Registered Students
            </p>

            <p className="mt-1 text-2xl font-bold text-white">
              {students.length}
            </p>
          </div>

        </div>
      </header>

      <main className="mx-auto max-w-[1700px] space-y-7 px-5 py-7">

        <Card className="!border-[#30363d] !bg-[#161b22] !text-white !shadow-none">

          <Card.Body className="!bg-[#161b22] !p-6">

            <div className="mb-6">
              <p className="text-sm font-semibold !text-[#58a6ff]">
                REGISTRATION
              </p>

              <h2 className="mt-1 text-2xl font-semibold !text-white">
                Add Student
              </h2>

              <p className="mt-1 text-sm !text-[#8b949e]">
                Complete the information below before registering the student.
              </p>
            </div>

            {error && (
              <Alert variant="danger">
                {error}
              </Alert>
            )}

            <Form onSubmit={handleSubmit}>

              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">

                <Form.Group>
                  <Form.Label className="!text-[#f0f6fc]">
                    Firstname
                  </Form.Label>

                  <Form.Control
                    type="text"
                    placeholder="Enter firstname"
                    value={firstname}
                    onChange={(e) =>
                      setFirstname(e.target.value)
                    }
                    className="!border-[#30363d] !bg-[#0d1117] !text-white placeholder:!text-[#8b949e]"
                  />
                </Form.Group>

                <Form.Group>
                  <Form.Label className="!text-[#f0f6fc]">
                    Lastname
                  </Form.Label>

                  <Form.Control
                    type="text"
                    placeholder="Enter lastname"
                    value={lastname}
                    onChange={(e) =>
                      setLastname(e.target.value)
                    }
                    className="!border-[#30363d] !bg-[#0d1117] !text-white placeholder:!text-[#8b949e]"
                  />
                </Form.Group>

                <Form.Group>
                  <Form.Label className="!text-[#f0f6fc]">
                    Course
                  </Form.Label>

                  <Form.Select
                    value={course}
                    onChange={(e) =>
                      setCourse(e.target.value)
                    }
                    className="!border-[#30363d] !bg-[#0d1117] !text-white"
                  >
                    <option
                      value=""
                      className="bg-[#0d1117] text-white"
                    >
                      Select Course
                    </option>

                    <option
                      value="BSIT"
                      className="bg-[#0d1117] text-white"
                    >
                      BSIT
                    </option>

                    <option
                      value="BSCS"
                      className="bg-[#0d1117] text-white"
                    >
                      BSCS
                    </option>

                    <option
                      value="BSIS"
                      className="bg-[#0d1117] text-white"
                    >
                      BSIS
                    </option>
                  </Form.Select>
                </Form.Group>

                <Form.Group>
                  <Form.Label className="!text-[#f0f6fc]">
                    Email
                  </Form.Label>

                  <Form.Control
                    type="email"
                    placeholder="student@email.com"
                    value={email}
                    onChange={(e) =>
                      setEmail(e.target.value)
                    }
                    className="!border-[#30363d] !bg-[#0d1117] !text-white placeholder:!text-[#8b949e]"
                  />
                </Form.Group>

              </div>

              <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end">

                <Form.Group>
                  <Form.Label className="!text-[#f0f6fc]">
                    Address
                  </Form.Label>

                  <Form.Control
                    type="text"
                    placeholder="Example: Pasay City, Philippines"
                    value={address}
                    onChange={(e) =>
                      setAddress(e.target.value)
                    }
                    className="!border-[#30363d] !bg-[#0d1117] !text-white placeholder:!text-[#8b949e]"
                  />

                  <Form.Text className="!text-[#8b949e]">
                    The address will be converted into latitude and longitude.
                  </Form.Text>
                </Form.Group>

                <Button
                  type="submit"
                  disabled={loading}
                  className="!border-0 !bg-[#238636] px-7 py-2.5 font-semibold !text-white hover:!bg-[#2ea043]"
                >
                  {loading
                    ? "Locating..."
                    : "Register Student"}
                </Button>

              </div>

            </Form>

          </Card.Body>

        </Card>

        <Card className="!overflow-hidden !border-[#30363d] !bg-[#161b22] !text-white !shadow-none">

          <Card.Body className="!border-b !border-[#30363d] !bg-[#161b22] !p-5">

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

              <div>
                <h2 className="text-2xl font-semibold !text-white">
                  Location Map
                </h2>

                <p className="mt-1 text-sm !text-[#8b949e]">
                  Click a marker to view the student's information.
                </p>
              </div>

              <Badge bg="success">
                {students.length} Markers
              </Badge>

            </div>

          </Card.Body>

          <MapContainer
            center={[14.5995, 121.033]}
            zoom={11}
            className="h-[650px] w-full xl:h-[720px]"
          >

            <TileLayer
              attribution="&copy; OpenStreetMap contributors"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <MoveMap location={selectedLocation} />

            {students.map((student) => (
              <Marker
                key={student.id}
                position={[
                  student.latitude,
                  student.longitude,
                ]}
                eventHandlers={{
                  click: () =>
                    setSelectedLocation(student),
                }}
              >

                <Popup>
                  <div className="text-black">

                    <h3 className="mb-2 text-lg font-bold">
                      {student.firstname} {student.lastname}
                    </h3>

                    <p>
                      <strong>Course:</strong>{" "}
                      {student.course}
                    </p>

                    <p>
                      <strong>Email:</strong>{" "}
                      {student.email}
                    </p>

                    <p>
                      <strong>Address:</strong>
                      <br />
                      {student.address}
                    </p>


                    <p>
                      <strong>Coordinates:</strong>
                      <br />
                      {student.latitude}, {student.longitude}
                    </p>

                  </div>
                </Popup>

              </Marker>
            ))}

          </MapContainer>

        </Card>

        <Card className="!border-[#30363d] !bg-[#161b22] !text-white !shadow-none">

          <Card.Body className="!bg-[#161b22] !p-5">

            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

              <div>
                <h2 className="text-2xl font-semibold !text-white">
                  Student Records
                </h2>

                <p className="mt-1 text-sm !text-[#8b949e]">
                  Complete list of registered students.
                </p>
              </div>

              <Badge bg="primary">
                {students.length} Records
              </Badge>

            </div>

            {students.length === 0 ? (

              <div className="rounded-lg border border-dashed border-[#30363d] bg-[#0d1117] py-14 text-center">

                <p className="text-xl font-semibold text-white">
                  No Student Records
                </p>

                <p className="mt-1 text-sm text-[#8b949e]">
                  Register a student to display records.
                </p>

              </div>



            ) : (

              <div className="w-full overflow-x-auto">

                <Table
                  responsive
                  hover
                  variant="dark"
                  className="mb-0 w-full align-middle"
                >

                  <thead>
                    <tr>
                      <th className="whitespace-nowrap">
                        #
                      </th>

                      <th className="whitespace-nowrap">
                        Student
                      </th>

                      <th className="whitespace-nowrap">
                        Course
                      </th>

                      <th className="whitespace-nowrap">
                        Email
                      </th>

                      <th>
                        Address
                      </th>

                      <th className="whitespace-nowrap">
                        Coordinates
                      </th>

                      <th className="whitespace-nowrap text-center">
                        Action
                      </th>
                    </tr>
                  </thead>

                  <tbody>

                    {students.map((student, index) => (

                      <tr key={student.id}>

                        <td>
                          {index + 1}
                        </td>

                        <td className="whitespace-nowrap">
                          {student.firstname}{" "}
                          {student.lastname}
                        </td>

                        <td>
                          <Badge bg="primary">
                            {student.course}
                          </Badge>
                        </td>

                        <td className="whitespace-nowrap">
                          {student.email}
                        </td>

                        <td className="min-w-[300px]">
                          {student.address}
                        </td>

                        <td className="whitespace-nowrap">
                          Lat: {student.latitude.toFixed(5)}
                          <br />
                          Lng: {student.longitude.toFixed(5)}
                        </td>

                        <td className="whitespace-nowrap text-center">

                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() =>
                              handleDelete(student.id)
                            }
                          >
                            Delete
                          </Button>

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </Table>

              </div>

            )}

          </Card.Body>

        </Card>

      </main>

      <footer className="mt-8 border-t border-[#30363d] bg-[#010409] py-5 text-center text-sm text-[#8b949e]">
        Rc Cura from INF233
      </footer>

    </div>
  );
}

export default App;