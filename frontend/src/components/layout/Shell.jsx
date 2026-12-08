import NavBar from './NavBar';
export default function Shell({ children }) {
  return <div className="shell"><NavBar /><main>{children}</main><footer>MediSlot clinic appointments</footer></div>;
}
