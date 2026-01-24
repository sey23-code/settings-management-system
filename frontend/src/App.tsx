import React, { useState, useEffect } from 'react';
import { createSetting, getAllSettings, updateSettingById, deleteSettingById } from './services/api';
import './App.css';
import JsonView from '@uiw/react-json-view';


function App() {
  const [settings, setSettings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true)
  const [limit] = useState(5);
  const [offset, setOffset] = useState(0);
  const [jsonError, setJsonError] = useState<string | null>(null);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  };
  //For editing entries
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<any>(null);
  //For creating entries
  const [showForm, setShowForm] = useState<boolean>(false);
  const [newData, setNewData] = useState<string>('');
  //For pagination
  const [hasMore, setHasMore] = useState(false);

  const fetchSettings = async () => {
    setLoading(true)
    try {
      const data = await getAllSettings(limit, offset);
      setSettings(data.settings)
      setHasMore(data.hasMore)
    } catch (err) {
      console.error('Failed to fetch settings:', err)
    } finally {
      setLoading(false)
    }
  };
  useEffect(() => {
    fetchSettings();
  }, [offset]);
  //Function to handle entries
  const handleUpdate = (setting: any) => {
    setEditingId(setting.id);
    setEditData(JSON.stringify(setting.json_data, null, 2));
  };
  //Function to delete entries
  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this setting?')) {
      await deleteSettingById(id);
      if (settings.length === 1 && offset > 0) {
        setOffset(prev => Math.max(0, prev - limit))
      } else {
        fetchSettings();
      }
    }
  };
  //Function to save update entries
  const handleSave = async () => {
    //Makes sure editingId isn't null
    if (!editingId) return;
    try {
        if (window.confirm('Are you sure you want to update this setting?')) {
          setJsonError(null);
          await updateSettingById(editingId, JSON.parse(editData));
          setEditingId(null);
          setEditData(null);
          fetchSettings();
    }
    } catch {
      setJsonError('Invalid JSON. Please fix the syntax before saving.')
    }
  };
  //Cancels the update when user clicks cancel
  const handleCancel = () => {
    setEditingId(null);
    setEditData(null);
  };
  //Function to show create form
  const handleShowForm = () => {
    setShowForm(true);
    setJsonError(null);
  }
  //Function to handle create form
  const handleCreateSetting = async () => {
    try {
      if (window.confirm('Are you sure you want to create this setting?')) {
        const parsedData = JSON.parse(newData);
        setJsonError(null);
        await createSetting(parsedData);
        setShowForm(false);
        setNewData('');
        setOffset(0);
        fetchSettings();
      }
    } catch {
      setJsonError("Invalid JSON. Please check commas, quotes, and braces.")
    }
  }
  //Function to handle cancel form
  const handleCancelForm = () => {
    setShowForm(false);
    setNewData('');
    setJsonError(null);
  }
  //Functions to handle paging logic
  const handleNextPage = () => { //Next page
    setOffset(prev => prev + limit); 
  };
  const handlePreviousPage = () => { //Previous page
    setOffset(prev => Math.max(0, prev - limit))
  }

  if (loading) {
    return <p>Loading...</p>
  }

  const sortedSettings = [...settings].sort(
    (a,b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
  const displayedSettings = sortedSettings.slice(0, limit);

  return (
  <div className="App">
    <h1 className="center-heading">Settings Management System</h1>
    <h3 className="center-heading">
      Store and manage your JSON configuration settings easily. Create new
      settings, update existing ones, or delete settings you no longer need.
      All data is stored securely and can be accessed anytime.
    </h3>

    <div style={{ margin: "15px 0", marginLeft: "620px" }}>
      <button onClick={handleShowForm}>Create New Setting</button>
    </div>

    {showForm && (
      <div>
        <h2 className="center-heading">Create New Setting</h2>

        <textarea
          rows={10}
          cols={50}
          value={newData}
          onChange={(e) => setNewData(e.target.value)}
          placeholder="Enter JSON data here..."
          style={{ display: "block", margin: "0 auto" }}
        />

        {jsonError && (
          <p style={{ color: "red", textAlign: "center" }}>
            {jsonError}
          </p>
        )}

        <div style={{ margin: "15px 0", marginLeft: "620px" }}>
          <button onClick={handleCreateSetting}>Create</button>
          <button onClick={handleCancelForm}>Cancel</button>
        </div>
      </div>
    )}

    <table style={{ margin: "0 auto", textAlign: "center" }}>
      <thead>
        <tr>
          <th className="table-columns">ID</th>
          <th className="table-columns">Settings Data</th>
          <th className="table-columns">Actions</th>
          <th className='table-columns'>Time Created</th>
        </tr>
      </thead>

      <tbody>
        {displayedSettings.map((setting) => (
          <tr key={setting.id}>
            <td className="table-cell">
              {setting.id.slice(0, 8)}
              <button onClick={() => copyToClipboard(setting.id)}>Copy</button>
            </td>
            <td className="table-cell">
              {editingId === setting.id ? (
                <>
                  <textarea
                    rows={10}
                    cols={50}
                    value={editData}
                    onChange={(e) => {
                      setEditData(e.target.value);
                      setJsonError(null);
                    }}
                  />

                  {jsonError && (
                    <p style={{ color: "red", textAlign: "center" }}>
                      {jsonError}
                    </p>
                  )}
                </>
              ) : (
                <JsonView value={setting.json_data}displayDataTypes={false}displayObjectSize={false}/>
              )}
            </td>

            <td>
              {editingId === setting.id ? (
                <>
                  <button onClick={handleSave}>Save</button>
                  <button onClick={handleCancel}>Cancel</button>
                </>
              ) : (
                <>
                  <button onClick={() => handleUpdate(setting)}>Update</button>
                  <button onClick={() => handleDelete(setting.id)}>Delete</button>
                </>
              )}
            </td>
            <td className='table-cell'>
              {new Date(setting.created_at).toLocaleString()}
            </td>
          </tr>
        ))}
      </tbody>
    </table>

    <div style={{ marginTop: "20px", textAlign: "center" }}>
      <button onClick={handlePreviousPage} disabled={offset === 0}>Previous</button>
      <span style={{ margin: "0 20px" }}>Page {Math.floor(offset / limit) + 1}</span>
      <button
        onClick={handleNextPage}
        disabled={!hasMore}
        style={{ marginLeft: "10px" }}>Next</button>
    </div>
  </div>
);

}
export default App;
