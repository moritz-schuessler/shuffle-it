'use client';

import { useQueryClient } from '@tanstack/react-query';

import Select from '@/components/ui/select';
import useDevices from '@/hooks/use-devices';
import useSelectedDevice from '@/hooks/use-selected-device';

const Devices = () => {
  const queryClient = useQueryClient();

  const { data: devices, isFetching } = useDevices();
  const { data: selectedDevice } = useSelectedDevice();

  return (
    <Select
      placeholder='Choose a Device...'
      className='min-w-0 flex-1'
      items={devices.map((device) => ({
        value: device.id,
        label: device.name,
      }))}
      value={selectedDevice ?? null}
      onValueChange={(newActive) => {
        queryClient.setQueryData(['selected-device'], () => newActive);
      }}
      name='selected-device'
      required
      disabled={isFetching}
    />
  );
};

export default Devices;
