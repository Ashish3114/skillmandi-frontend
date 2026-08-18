import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';
import api from './api/axios';

jest.mock('./api/axios', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    patch: jest.fn(),
  },
}));

const renderAtRoute = (route) => {
  window.history.pushState({}, '', route);
  return render(<App />);
};

const mockDashboardRequests = () => {
  api.get
    .mockResolvedValueOnce({
      data: {
        user: {
          id: 42,
          name: 'Asha Sharma',
          email: 'asha@example.com',
          college: 'Delhi University',
        },
      },
    })
    .mockResolvedValueOnce({ data: { listings: [{ id: 1 }, { id: 2 }] } })
    .mockResolvedValueOnce({
      data: {
        bookings: [
          {
            id: 1,
            status: 'completed',
            skill_name: 'Math tutoring',
            provider_name: 'Ravi',
          },
        ],
      },
    })
    .mockResolvedValueOnce({
      data: {
        bookings: [
          {
            id: 2,
            status: 'pending',
            skill_name: 'Guitar lessons',
            requester_name: 'Maya',
          },
        ],
      },
    })
    .mockResolvedValueOnce({
      data: {
        avg_rating: 4.7,
        total_reviews: 6,
      },
    });
};

beforeEach(() => {
  localStorage.clear();
  api.get.mockReset();
  api.post.mockReset();
  api.patch.mockReset();
});

afterEach(() => {
  jest.restoreAllMocks();
});

test('renders the login screen', () => {
  renderAtRoute('/login');

  expect(screen.getByRole('heading', { name: /skillmandi/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /log in/i })).toBeInTheDocument();
});

test('loads and displays dashboard data for an authenticated user', async () => {
  localStorage.setItem('token', 'test-token');
  mockDashboardRequests();

  renderAtRoute('/dashboard');

  expect(
    await screen.findByRole('heading', { name: 'Welcome back, Asha!' })
  ).toBeInTheDocument();
  expect(screen.getByText('Your Listings')).toBeInTheDocument();
  expect(screen.getByText('Pending Requests')).toBeInTheDocument();
  expect(screen.getByText('Average Rating')).toBeInTheDocument();
  expect(screen.getByText('6 reviews')).toBeInTheDocument();
  expect(screen.getByText('asha@example.com')).toBeInTheDocument();
  expect(screen.getByText('Delhi University')).toBeInTheDocument();
  expect(screen.getByText('New booking request for Guitar lessons')).toBeInTheDocument();
  expect(api.get).toHaveBeenCalledWith('/auth/me');
  expect(api.get).toHaveBeenCalledWith('/skills/my-listings');
  expect(api.get).toHaveBeenCalledWith('/bookings/my');
  expect(api.get).toHaveBeenCalledWith('/bookings/incoming');
  expect(api.get).toHaveBeenCalledWith('/reviews/user/42');
});

test('shows a retry message when dashboard data cannot be loaded', async () => {
  localStorage.setItem('token', 'test-token');
  jest.spyOn(console, 'error').mockImplementation(() => {});
  api.get.mockRejectedValue(new Error('Network error'));

  renderAtRoute('/dashboard');

  expect(
    await screen.findByRole('heading', { name: "We couldn't load your dashboard." })
  ).toBeInTheDocument();
  expect(screen.getByRole('alert')).toHaveTextContent(/check your connection/i);
  expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
});

test('logs the user out from the dashboard', async () => {
  localStorage.setItem('token', 'test-token');
  mockDashboardRequests();

  renderAtRoute('/dashboard');
  await screen.findByRole('heading', { name: 'Welcome back, Asha!' });

  fireEvent.click(screen.getByRole('button', { name: /log out/i }));

  expect(localStorage.getItem('token')).toBeNull();
  expect(await screen.findByRole('button', { name: /log in/i })).toBeInTheDocument();
});
