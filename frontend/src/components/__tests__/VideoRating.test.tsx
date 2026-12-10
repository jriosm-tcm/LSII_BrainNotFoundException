import {fireEvent,render,screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import {VideoRating} from '../VideoRating';
import {getRating,rateVideo} from '../../api/engagement';
jest.mock('../../api/engagement',()=>({getRating:jest.fn(),rateVideo:jest.fn()}));
it('updates my rating and aggregate',async()=>{
  jest.mocked(getRating).mockResolvedValue({data:{average:0,count:0,ownRating:0}} as never);
  jest.mocked(rateVideo).mockResolvedValue({data:{average:4,count:1,ownRating:4}} as never);
  render(<MemoryRouter><VideoRating id="42" email="user@example.test"/></MemoryRouter>);
  fireEvent.click(await screen.findByRole('button',{name:'Rate 4/5'}));
  expect(await screen.findByText('4.0/5 · 1 ratings')).toBeInTheDocument();
  expect(screen.getByRole('button',{name:'Rate 4/5'})).toHaveAttribute('aria-pressed','true');
  expect(rateVideo).toHaveBeenCalledWith('42',4);
});
it('offers sign-in to visitors',async()=>{
  jest.mocked(getRating).mockResolvedValue({data:{average:0,count:0,ownRating:0}} as never);
  render(<MemoryRouter><VideoRating id="42"/></MemoryRouter>);
  expect(screen.getByRole('link',{name:'Log in to rate'})).toBeInTheDocument();
  expect(await screen.findByText('0.0/5 · 0 ratings')).toBeInTheDocument();
  expect(screen.queryByRole('button',{name:'Rate 1/5'})).not.toBeInTheDocument();
});
