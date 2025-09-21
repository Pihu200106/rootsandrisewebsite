import React from "react";
import "./AddVideos.css";

export default function AddVideos() {
  const handleVideoSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);

    try {
      const res = await fetch("http://localhost:5000/api/seller/add-video", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      alert(data.msg || "Video uploaded!");
      e.target.reset();
    } catch (err) {
      console.error(err);
      alert("Failed to upload video");
    }
  };

  return (
    <div className="add-videos-page">
      <h2>📹 Upload Tutorial Video</h2>
      <form className="video-form" onSubmit={handleVideoSubmit}>
        <label>Video Title</label>
        <input type="text" name="title" placeholder="Enter video title" required />

        <label>Description</label>
        <textarea
          name="description"
          placeholder="Describe your tutorial"
          rows="3"
          required
        />

        <label>Upload Video</label>
        <input type="file" name="video" accept="video/*" required />

        <button type="submit">Upload Video</button>
      </form>
    </div>
  );
}
