const loginLink = document.getElementById('loginLink');
const profileToggle = document.getElementById('profileToggle');
const userDropdown = document.getElementById('userDropdown');
const logoutButton = document.getElementById('logoutButton');
const userMenu = document.getElementById('user-menu');

const profileUsername = document.getElementById('userName');
const profileEmail = document.getElementById('userEmail');
const profilePageUsername = document.getElementById('profileUsername');
const profilePageEmail = document.getElementById('profileEmail');

const profileCreatedAt = document.getElementById('profileCreatedAt');
const profileComments = document.getElementById('profileComments');
const adminBadge = document.getElementById('adminBadge');

async function updateUserMenu(session) 
{
    if (!session) 
        {
            loginLink.hidden = false;
            profileToggle.hidden = true;
            userDropdown.hidden = true;
            return;
        }

        loginLink.hidden = true;
        profileToggle.hidden = false;


        const { data: profile,error  } = await supabaseClient
            .from('profiles')
            .select('username, role, avatar_url')
            .eq('id', session.user.id)
            .maybeSingle();


            
                displayAvatar(profile?.avatar_url);

        if (profilePageUsername) {
            profilePageUsername.textContent = profile?.username || 'Korisnik';
        }

        if (profilePageEmail) {
            profilePageEmail.textContent = session.user.email || '';
        }
            
        
        if (error)
        {
            console.error('Greška prilikom učitavanja korisničkog profila:', error);
        }

        if (profileUsername) {
            profileUsername.textContent = profile?.username || 'Korisnik';
        }

        if (profileEmail) {
            profileEmail.textContent = session.user.email || '';
        }

        console.log('Dropdown username:', profileUsername);
console.log('Dropdown email:', profileEmail);
console.log('Učitani username:', profile?.username);
console.log('Učitani email:', session.user.email);  


        if(adminBadge)
        {
            adminBadge.hidden = profile?.role !== 'admin';
        }

        loadProfileStats(session.user.id);
}


async function checkSession() {
    const { data, error } = await supabaseClient.auth.getSession();
    
    if (error) {
        console.error('Greška prilikom provere sesije:', error);
        return;
    }

    await updateUserMenu(data.session);
}

checkSession();

supabaseClient.auth.onAuthStateChange((event, session) => {
    setTimeout(() => {
        updateUserMenu(session);
    },0);
});






profileToggle.addEventListener('click', (event) => {
        event.stopPropagation();
        userDropdown.hidden = !userDropdown.hidden;
    
   
});


document.addEventListener('click', (event) => {
    if(!userMenu.contains(event.target))
    {
        userDropdown.hidden = true;
    }
});


logoutButton.addEventListener('click', async () => {
    logoutButton.disabled = true;

    const { error } = await supabaseClient.auth.signOut();

    if(error)
    {
        console.error('Greška prilikom odjave:', error);
        alert('Došlo je do greške prilikom odjave. Molimo pokušajte ponovo.');
        logoutButton.disabled = false;
        return;
    }

    window.location.href = '#';
});


console.log({
  loginLink: document.getElementById('loginLink'),
  profileToggle: document.getElementById('profileToggle'),
  userDropdown: document.getElementById('userDropdown'),
  userMenu: document.getElementById('user-menu'),
  supabaseClient: typeof supabaseClient
});



const profileAvatar = document.getElementById('profileAvatar');
const avatarInput = document.getElementById('avatarInput');

const changeAvatarBtn = document.getElementById('changeAvatarBtn');
const avatarOption = document.getElementById('avatarOption');

function openAvatarPicker() {
    avatarInput.click();
}

if(changeAvatarBtn && avatarInput) {
    changeAvatarBtn.addEventListener('click', openAvatarPicker);
}

if(avatarOption && avatarInput) {
    avatarOption.addEventListener('click', openAvatarPicker);
}


function displayAvatar(url)
{

    const avatarContainers = [
        profileAvatar,
        userDropdown?.querySelector('.user-avatar')
    ];


    avatarContainers.forEach(container => {
        if(!container) return;

        let img = container.querySelector('.avatar-image');
        const icon = container.querySelector('i');



        if(url) {
            if(!img) {
                img = document.createElement('img');
                img.classList.add('avatar-image');
                img.alt = 'Profilna slika';
                container.appendChild(img);
            }

            img.src = url;


            if(icon) 
                icon.style.display = 'none';
            }

            else {
                if(img) img.remove();
                if(icon) icon.style.display = '';
            }

        
    });
}




   



if(avatarInput) {
    avatarInput.addEventListener('change', async (event) => {

        const file = avatarInput.files[0];

        if (!file) return;

        const allowedTypes = ['image/png', 'image/jpeg', 'image/webp'];

        if (!allowedTypes.includes(file.type)) {
            alert('Dozvoljeni formati su: PNG, JPEG, WEBP.');
            avatarInput.value = '';
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            alert('Maksimalna veličina fajla je 2MB.');
            avatarInput.value = '';
            return;
        }

        try { const { data:{user}, error:userError} = await supabaseClient.auth.getUser();


        console.log('Korisnik:', user);
console.log('Korisnički ID:', user?.id);
console.log('Greška:', userError);


        if(userError|| !user) {
            alert('Morate biti prijavljeni da biste promenili avatar.');
            return;
        }

        const filePath = `${user.id}/avatar`;
console.log('Putanja:', filePath);

        const { error: uploadError } = await supabaseClient
            .storage
            .from('avatars')
            .upload(filePath, file, { upsert: true, contentType: file.type });

        
        if (uploadError) throw uploadError;

        const {data} = supabaseClient.storage.from('avatars').getPublicUrl(filePath);

        const avatarUrl = `${data.publicUrl}?v=${Date.now()}`;

        const { error: updateError } = await supabaseClient
            .from('profiles')
            .update({ avatar_url: avatarUrl })
            .eq('id', user.id);

        if (updateError) throw updateError;

        displayAvatar(avatarUrl);   

        alert('Avatar uspešno promenjen!');

    }catch (error) {
        console.error('Greška prilikom promene avatara:', error);
        alert('Došlo je do greške prilikom promene avatara. Molimo pokušajte ponovo.');
    }

    avatarInput.value = '';
    });

}

async function loadProfileStats(userId) {

    const { data: profile, error: profileError } = await supabaseClient
        .from('profiles')
        .select('created_at')
        .eq('id', userId)
        .single();

    
    if (!profileError && profile?.created_at && profileCreatedAt) {
    
    
    profileCreatedAt.textContent = new Date(profile.created_at).toLocaleDateString('sr-RS', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
    }


    const { count, error: commentsError } = await supabaseClient
        .from('comments')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId);

    if (!commentsError && profileComments) {
        profileComments.textContent = count ?? 0;
    }
    


}

