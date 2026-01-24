//Mocks api calls
jest.mock('../services/api', () => ({
  getAllSettings: jest.fn(),
  createSetting: jest.fn(),
  updateSettingById: jest.fn(),
  deleteSettingById: jest.fn(),
}));

import {render, screen, waitFor, fireEvent} from '@testing-library/react';
import App from '../App';
import * as api from '../services/api'
import userEvent from '@testing-library/user-event';

describe('Settings Management System Frontend Tests', () => {
    //Test to check displaying all settings
    test('Displays All Settings', async () => {
    (api.getAllSettings as jest.Mock).mockResolvedValue({
      settings: [
        {
          id: '1s45HB8',
          json_data: { name: 'test' },
          created_at: '2026-01-23T12:43:17Z',
        },
      ],
      hasMore: false,
    });
    render(<App/>);
    expect(await screen.findByText(/1s45HB8/i)).toBeInTheDocument();
  });
  //Test to check updating settings
  test('Update a Setting', async () => {
  jest.spyOn(window, 'confirm').mockReturnValue(true);
  (api.getAllSettings as jest.Mock).mockResolvedValue({
    settings: [
      {
        id: '1s45HB8',
        json_data: { name: 'test' },
        created_at: '2026-01-23T12:43:17Z',
      },
    ],
    hasMore: false,
  });
  (api.updateSettingById as jest.Mock).mockResolvedValue({});
  render(<App />);
  expect(await screen.findByText(/1s45HB8/i)).toBeInTheDocument();

  // Enter edit mode
  await userEvent.click(
    screen.getByRole('button', { name: /Update/i })
  );
  const textArea = screen.getByRole('textbox');
  fireEvent.change(textArea, {
    target: { value: JSON.stringify({ name: 'updated' }, null, 2) },
  });
  // Save action
  await userEvent.click(
    screen.getByRole('button', { name: /Save/i })
  );
  await waitFor(() => {
    expect(api.updateSettingById).toHaveBeenCalledWith(
      '1s45HB8',
      { name: 'updated' });
    });
});

});
