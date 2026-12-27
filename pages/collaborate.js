// The old Collaborate page now sends visitors to the contact form
export async function getServerSideProps() {
  return {
    redirect: {
      destination: "/contact",
      permanent: true,
    },
  };
}

export default function Collaborate() {
  return null;
}
