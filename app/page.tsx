export default function HomePage() {
  return (
    <div>
      <h1>Travel App (Dev Mode)</h1>

      <p>
        This is a temporary development UI to validate database logic,
        timelines, and workflows before building the real frontend.
      </p>

      <ul>
        <li>
          <strong>Timeline</strong> – Authoritative view combining stays and plans
        </li>
        <li>
          <strong>Stays</strong> – Create and manage actual stays (auto-creates properties)
        </li>
      </ul>

      <p>
        Once flows are validated, this UI will be replaced by a proper product
        interface.
      </p>
    </div>
  );
}
