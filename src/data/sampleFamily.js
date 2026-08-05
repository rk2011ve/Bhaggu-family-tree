const blank = { birthDate: '', phone: '', location: '', photoUrl: '', spouseId: null, alternateName: '' }

function chartId(code) {
  return `00000000-0000-4000-8000-${code.slice(1).padStart(12, '0')}`
}

function member(id, name, branch, parentId = null, options = {}) {
  return {
    ...blank,
    id: chartId(id),
    name,
    alternateName: options.alternateName || '',
    branch,
    fatherId: options.motherId ? null : (parentId ? chartId(parentId) : null),
    motherId: options.motherId ? chartId(options.motherId) : null,
    notes: options.notes || ''
  }
}

const noFurtherFamily = 'No children or further family are recorded in the source chart.'

export const SAMPLE_FAMILY = [
  member('b001', 'Bhaggu', 'Bhaggu', null, { notes: 'Founder shown at the top of the available family chart.' }),

  member('b002', 'Ramphal', 'Ramphal', 'b001'),
  member('b003', 'RamGulam', 'RamGulam', 'b001'),
  member('b004', 'RamDeen', 'RamDeen', 'b001'),

  member('b005', 'Krupal', 'Ramphal', 'b002'),
  member('b006', 'Jittulal', 'Ramphal', 'b002', { notes: noFurtherFamily }),
  member('b007', 'Kaalika', 'Ramphal', 'b002'),

  member('b008', 'Sukhdev', 'Ramphal', 'b005'),
  member('b009', 'Sahdev', 'Ramphal', 'b005'),
  member('b010', 'Hardev', 'Ramphal', 'b005'),
  member('b011', 'Dhanesaree', 'Ramphal', 'b008', { notes: 'Daughter of Sukhdev.' }),
  member('b012', 'Jagjeevan', 'Ramphal', null, { motherId: 'b011' }),
  member('b013', 'Jagdeesh', 'Ramphal', null, { motherId: 'b011' }),
  member('b014', 'Jairam', 'Ramphal', 'b009'),
  member('b015', 'Shivram', 'Ramphal', 'b009'),
  member('b016', 'Ghanshyam', 'Ramphal', 'b009'),
  member('b017', 'Munna', 'Ramphal', 'b014'),
  member('b018', 'Ramesh', 'Ramphal', 'b014'),
  member('b019', 'Samresh', 'Ramphal', 'b014'),
  member('b020', 'Dinesh', 'Ramphal', 'b015'),
  member('b021', 'Umesh', 'Ramphal', 'b015'),
  member('b022', 'Brijesh', 'Ramphal', 'b015'),
  member('b023', 'Dheepak', 'Ramphal', 'b016'),
  member('b024', 'Bacchan', 'Ramphal', 'b010'),
  member('b025', 'Jiyalaal', 'Ramphal', 'b010'),
  member('b026', 'Rangeelal', 'Ramphal', 'b025'),
  member('b027', 'Kalinda', 'Ramphal', 'b025'),
  member('b028', 'Laalbahadur', 'Ramphal', 'b025'),

  member('b029', 'Mathura', 'Ramphal', 'b007'),
  member('b030', 'Pulloo', 'Ramphal', 'b007'),
  member('b031', 'Medar', 'Ramphal', 'b007'),
  member('b032', 'Lalchand', 'Ramphal', 'b029'),
  member('b033', 'Rajendra', 'Ramphal', 'b032'),
  member('b034', 'Vinod', 'Ramphal', 'b032'),
  member('b035', 'Phoolchand', 'Ramphal', 'b030'),
  member('b036', 'Jivbodhan', 'Ramphal', 'b030'),
  member('b037', 'Shivbodhan', 'Ramphal', 'b030'),
  member('b038', 'Dharmendra', 'Ramphal', 'b036'),
  member('b039', 'Jitendra', 'Ramphal', 'b036'),
  member('b040', 'Ravindra', 'Ramphal', 'b037'),
  member('b041', 'Ravi', 'Ramphal', 'b037'),
  member('b042', 'Mohan', 'Ramphal', 'b031'),
  member('b043', 'Sohan', 'Ramphal', 'b031'),
  member('b044', 'Shobhnath', 'Ramphal', 'b031'),
  member('b045', 'Ramnaval', 'Ramphal', 'b042'),
  member('b046', 'Ramesh', 'Ramphal', 'b043'),
  member('b047', 'Shamsher', 'Ramphal', 'b043'),
  member('b048', 'Kamlesh', 'Ramphal', 'b044'),

  member('b049', 'Shivpal', 'RamGulam', 'b003', { notes: noFurtherFamily }),
  member('b050', 'Harpal', 'RamGulam', 'b003', { notes: noFurtherFamily }),

  member('b051', 'PruthveeRam', 'RamDeen', 'b004', { notes: noFurtherFamily }),
  member('b052', 'Dhaneeram', 'RamDeen', 'b004'),
  member('b053', 'HitooRam', 'RamDeen', 'b004'),
  member('b054', 'Harishankar', 'RamDeen', 'b052'),
  member('b055', 'Bramhshankar', 'RamDeen', 'b052'),
  member('b056', 'Kanhaiya', 'RamDeen', 'b054'),
  member('b057', 'Ramkishun', 'RamDeen', 'b054'),
  member('b058', 'Haldhar', 'RamDeen', 'b054'),
  member('b059', 'Manju Devi', 'RamDeen', 'b056', { notes: 'Daughter of Kanhaiya.' }),
  member('b060', 'Rajkumar', 'RamDeen', 'b057'),
  member('b061', 'Dileep', 'RamDeen', 'b057'),
  member('b062', 'Pradeep', 'RamDeen', 'b057'),
  member('b063', 'Manoj', 'RamDeen', 'b057'),
  member('b064', 'Vinod', 'RamDeen', 'b058'),
  member('b065', 'Dharmendra', 'RamDeen', 'b058'),
  member('b066', 'Ravindra', 'RamDeen', 'b058'),
  member('b067', 'Lalman', 'RamDeen', 'b055'),
  member('b068', 'Lallan', 'RamDeen', 'b055'),
  member('b069', 'Heeralal', 'RamDeen', 'b055'),
  member('b070', 'Jawaharlal', 'RamDeen', 'b055'),
  member('b071', 'Mahendra', 'RamDeen', 'b067'),
  member('b072', 'Surendra', 'RamDeen', 'b067'),
  member('b073', 'Arvind', 'RamDeen', 'b068'),
  member('b074', 'Rajesh', 'RamDeen', 'b068', { alternateName: 'Guddu' }),
  member('b075', 'Raj Kumar', 'RamDeen', 'b069'),
  member('b076', 'Rajeev', 'RamDeen', 'b069'),
  member('b077', 'Ram Singh', 'RamDeen', 'b070'),
  member('b078', 'Shyam Singh', 'RamDeen', 'b070'),

  member('b079', 'Ramshankar', 'RamDeen', 'b053', { notes: noFurtherFamily }),
  member('b080', 'Devshankar', 'RamDeen', 'b053'),
  member('b081', 'Ramnarayan', 'RamDeen', 'b053', { alternateName: 'Shyamnarayan' }),
  member('b082', 'Lallar', 'RamDeen', 'b080', { alternateName: 'Gareeb' }),
  member('b083', 'Ramashray', 'RamDeen', 'b082'),
  member('b084', 'Shya Aasarr', 'RamDeen', 'b082'),
  member('b085', 'Swaminath', 'RamDeen', 'b082'),
  member('b086', 'Sahmbhoolal', 'RamDeen', 'b081', { notes: noFurtherFamily }),
  member('b087', 'Omprakash', 'RamDeen', 'b081'),
  member('b088', 'Rajkumar', 'RamDeen', 'b081'),
  member('b089', 'Kamal Kant', 'RamDeen', 'b087'),
  member('b090', 'Tarun Verma', 'RamDeen', 'b088'),
  member('b091', 'Rudra Verma', 'RamDeen', 'b074'),
  member('b092', 'Vivaan Verma', 'RamDeen', 'b074')
]

export const DEMO_INVITE_CODE = 'FAMILY2026'
export const DEMO_ADMIN_CODE = 'ADMIN2026'
