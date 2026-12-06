
function Footer() {
  return (
    <footer className="footer">
      <div>
        <h2>City<span>Mart</span></h2>
        <p>Every Store, One Platform.</p>
      </div>

      <p>
        © {new Date().getFullYear()} City Mart.
        All rights reserved.
      </p>
    </footer>
  );
}

export default Footer;