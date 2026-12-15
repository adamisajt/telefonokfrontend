import { useEffect, useState } from "react";

export interface Phone {
  id: number;
  name: string;
  brand: string;
  price: number;
  stock: number;
  inStock: boolean;
  colors: string[];
}

const API = `${import.meta.env.VITE_API_URL ?? "http://localhost:3000"}/phones`;

export default function PhoneList() {
  const [phones, setPhones] = useState<Phone[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [newPrices, setNewPrices] = useState<Record<number, string>>({});
  const [busyIds, setBusyIds] = useState<number[]>([]);
  
  // Load
  useEffect(() => {
    loadPhones();
  }, []);

  async function loadPhones() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(API);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data: unknown = await response.json();
      if (!Array.isArray(data)) {
        throw new Error("A szerver hibas listat adott");
      }
      setPhones(data as Phone[]);
    } catch {
      setError("A szerver nem elerheto vagy hibas valaszt adott");
    } finally {
      setLoading(false);
    }
  }
  // change
  async function changePhone(id: number, changes: Partial<Phone>) {
    setBusyIds((ids) => [...ids, id]);
    setMessage("");
    try {
      const response = await fetch(`${API}/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes),
      });

      if (!response.ok) {
        setMessage("Hiba tortent a modositas kozben");
        return;
      }

      const updatedPhone: Phone = await response.json();
      setPhones((current) =>
        current.map((phone) => (phone.id === id ? updatedPhone : phone)),
      );
      setMessage("Sikeres modositas");
    } catch {
      setMessage("Sikertele modositas");
    } finally {
      setBusyIds((ids) => ids.filter((busyId) => busyId !== id));
    }
  }

  if (loading) {
    return (
      <div className="d-flex justify-content-center py-5" role="status">
        <div className="spinner-border text-primary" aria-label="Betoltes" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-5">
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
        <button className="btn btn-primary" onClick={loadPhones}>
          Ujraprobalkozas
        </button>
      </div>
    );
  }


  // cards render
  return (
    <div>
      {message && (
        <div className="alert alert-info" role="status">
          {message}
        </div>
      )}

      {phones.length === 0 && (
        <div className="alert alert-secondary text-center">
          Nincs megjelenitheto telefon
        </div>
      )}
        
      <div className="row g-4">
        {phones.map((phone) => (
          <div className="col-12 col-md-6 col-xl-4" key={phone.id}>
            <div className="card h-100 shadow-sm">
              <div className="card-body">
                <h5 className="card-title mb-3">{phone.name}</h5>
                <p className="mb-2">
                  Marka: <strong>{phone.brand}</strong>
                </p>
                <p className="mb-2">
                  Ar: <strong>{phone.price}  * 343.3 Ft</strong>
                </p>
                <p className="mb-2">
                  Keszlets: <strong>{phone.stock} db</strong>
                </p>
                <p className="mb-3">Szinek: {phone.colors.join(", ")}</p>

                {phone.inStock ? (
                  <span className="badge bg-success">Raktaron</span>
                ) : (
                  <span className="badge bg-danger">Nincs raktaron</span>
                )}

                {phone.stock === 0 && (
                  <p className="text-danger mt-3 mb-0">Elfogyott</p>
                )}
              </div>

              <div className="card-footer">
                <div className="d-flex flex-wrap gap-2">
                  <button
                    className="btn btn-warning btn-sm"
                    disabled={busyIds.includes(phone.id)}
                    onClick={() =>
                      changePhone(phone.id, { inStock: !phone.inStock })
                    }
                  >
                    Raktaron/Nincs raktaron
                  </button>

                  <button
                    className="btn btn-success btn-sm"
                    disabled={busyIds.includes(phone.id)}
                    onClick={() =>
                      changePhone(phone.id, {
                        stock: phone.stock + 1,
                        inStock: true,
                      })
                    }
                  >
                    +1 keszlet
                  </button>
                </div>
                
                <div className="input-group input-group-sm mt-3">
                  <input
                    type="number"
                    min="1"
                    className="form-control"
                    aria-label={`${phone.name} uj ara`}
                    placeholder="Uj ar"
                    value={newPrices[phone.id] ?? ""}
                    onChange={(event) =>
                      setNewPrices((prices) => ({
                        ...prices,
                        [phone.id]: event.target.value,
                      }))
                    }
                  />
                  <button
                    className="btn btn-primary"
                    disabled={
                      busyIds.includes(phone.id) || !newPrices[phone.id]
                    }
                    onClick={() => {
                      const price = Number(newPrices[phone.id]);
                      if (!Number.isInteger(price) || price < 1) {
                        setMessage("Az ar csak pozitiv egesz szam lehet");
                        return;
                      }
                      changePhone(phone.id, { price });
                    }}
                  >
                    Uj ar
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
