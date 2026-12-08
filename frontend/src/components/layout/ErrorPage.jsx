import { Component } from 'react';
export default class ErrorPage extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed ? <main role="alert"><h1>Something went wrong</h1><a href="/">Reload MediSlot</a></main> : this.props.children;
  }
}
