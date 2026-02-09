import { useState, useEffect } from 'react';
import { farmer as farmerApi } from '../api/client';
import './Farms.css';

export default function Farms() {
  const [farms, setFarms] = useState([]);
  const [crops, setCrops] = useState([]);
  const [showAddFarm, setShowAddFarm] = useState(false);
  const [showAddCrop, setShowAddCrop] = useState(null);
  const [formFarm, setFormFarm] = useState({ name: '', area_acres: '', district: '', state: '', lat: '', lng: '' });
  const [formCrop, setFormCrop] = useState({ farm_id: '', crop_name: '', season: '', area_acres: '' });

  const load = () => {
    farmerApi.farms().then(setFarms).catch(console.error);
    farmerApi.crops().then(setCrops).catch(console.error);
  };

  useEffect(load, []);

  const submitFarm = async (e) => {
    e.preventDefault();
    try {
      await farmerApi.addFarm({
        ...formFarm,
        area_acres: parseFloat(formFarm.area_acres) || 0,
        lat: formFarm.lat ? parseFloat(formFarm.lat) : undefined,
        lng: formFarm.lng ? parseFloat(formFarm.lng) : undefined,
      });
      setFormFarm({ name: '', area_acres: '', district: '', state: '', lat: '', lng: '' });
      setShowAddFarm(false);
      load();
    } catch (err) {
      alert(err.message);
    }
  };

  const submitCrop = async (e, farmId) => {
    e?.preventDefault();
    const fid = farmId ?? formCrop.farm_id ?? showAddCrop;
    if (!fid) return;
    try {
      await farmerApi.addCrop({
        farm_id: parseInt(fid, 10),
        crop_name: formCrop.crop_name,
        season: formCrop.season || undefined,
        area_acres: formCrop.area_acres ? parseFloat(formCrop.area_acres) : undefined,
      });
      setFormCrop({ farm_id: '', crop_name: '', season: '', area_acres: '' });
      setShowAddCrop(null);
      load();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="farms-page">
      <h1 className="page-title">🌱 My Farms & Crops</h1>
      <p className="page-sub">Add farm and crop details for location-based alerts and advisory.</p>

      <div className="card">
        <div className="card-head">
          <h2>Farms</h2>
          <button type="button" className="btn btn-primary" onClick={() => setShowAddFarm(true)}>+ Add Farm</button>
        </div>
        {showAddFarm && (
          <form onSubmit={submitFarm} className="form-inline">
            <input placeholder="Farm name" value={formFarm.name} onChange={(e) => setFormFarm((f) => ({ ...f, name: e.target.value }))} required />
            <input type="number" step="0.01" placeholder="Area (acres)" value={formFarm.area_acres} onChange={(e) => setFormFarm((f) => ({ ...f, area_acres: e.target.value }))} required />
            <input placeholder="District" value={formFarm.district} onChange={(e) => setFormFarm((f) => ({ ...f, district: e.target.value }))} />
            <input placeholder="State" value={formFarm.state} onChange={(e) => setFormFarm((f) => ({ ...f, state: e.target.value }))} />
            <input type="number" step="any" placeholder="Lat (optional)" value={formFarm.lat} onChange={(e) => setFormFarm((f) => ({ ...f, lat: e.target.value }))} />
            <input type="number" step="any" placeholder="Lng (optional)" value={formFarm.lng} onChange={(e) => setFormFarm((f) => ({ ...f, lng: e.target.value }))} />
            <button type="submit" className="btn btn-primary">Save</button>
            <button type="button" className="btn btn-outline" onClick={() => setShowAddFarm(false)}>Cancel</button>
          </form>
        )}
        {farms.length === 0 ? (
          <p className="muted">No farms added. Add one to get location-based weather.</p>
        ) : (
          <ul className="farms-list">
            {farms.map((f) => (
              <li key={f.id}>
                <strong>{f.name}</strong> — {f.area_acres} acres {f.district && `• ${f.district}, ${f.state || ''}`}
                <button type="button" className="btn-sm btn-outline" onClick={() => setShowAddCrop(f.id)}>+ Crop</button>
                {showAddCrop === f.id && (
                  <form onSubmit={(e) => submitCrop(e, f.id)} className="form-crop">
                    <input placeholder="Crop name" value={formCrop.crop_name} onChange={(e) => setFormCrop((c) => ({ ...c, crop_name: e.target.value }))} required />
                    <input placeholder="Season" value={formCrop.season} onChange={(e) => setFormCrop((c) => ({ ...c, season: e.target.value }))} />
                    <input type="number" step="0.01" placeholder="Area (acres)" value={formCrop.area_acres} onChange={(e) => setFormCrop((c) => ({ ...c, area_acres: e.target.value }))} />
                    <button type="submit" className="btn btn-primary">Add Crop</button>
                    <button type="button" className="btn btn-outline" onClick={() => setShowAddCrop(null)}>Cancel</button>
                  </form>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="card">
        <h2>Crops</h2>
        {crops.length === 0 ? (
          <p className="muted">No crops added. Add a farm first, then add crops.</p>
        ) : (
          <ul className="crops-list">
            {crops.map((c) => (
              <li key={c.id}><strong>{c.crop_name}</strong> — {c.farm_name} {c.season && `• ${c.season}`}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
