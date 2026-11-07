import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="p-12 text-center">
          <h1>Something went wrong</h1>
          <p>Please refresh the page. If this continues, contact support.</p>
        </div>
      );
    }
    return this.props.children;
  }
}
