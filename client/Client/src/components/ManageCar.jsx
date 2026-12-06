import { useState } from 'react';
import CarForm from './CarForm.jsx';

const ManageCar = () => {
  const [carToEdit, setCarToEdit] = useState(false);

  const handleSelection = () =>{
    setCarToEdit(!carToEdit);
  }
  const handleFormSubmitSuccess = () => {
    console.log("Form submitted successfully!");
  };

  return (
    <div>
      <label htmlFor='editcar'>Do you want to edit a car ?</label>
      <input name='editcar' type='checkbox' value={carToEdit} onChange={handleSelection}/>
      <h1 className='text-center text-4xl font-semibold'>{carToEdit ? "Edit Car" : "Add New Car"}</h1>
      <CarForm car={carToEdit} onSubmitSuccess={handleFormSubmitSuccess} />
    </div>
  );
};

export default ManageCar;
